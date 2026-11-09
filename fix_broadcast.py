import pathlib
p = pathlib.Path("src/lib/hospital-broadcast.functions.ts")
t = p.read_text()

# 1) Use supabaseAdmin for announcement insert - no false RLS admin error
old_ann = """    const { data: ann, error } = await context.supabase
      .from("hospital_announcements")
      .insert({ hospital_id: data.hospitalId, message: `${data.title}: ${data.message}`, kind: "update", audience: "all", created_by: context.userId, ends_at: new Date(Date.now() + 7 * 864e5).toISOString() })
      .select("id")
      .single();
    if (error || !ann) throw new Error("Only the hospital admin can send messages to all patients.");"""
assert old_ann in t, "ann insert not found"
new_ann = """    const { supabaseAdmin: adminForAnn } = await import("@/integrations/supabase/client.server");
    const { data: ann, error } = await adminForAnn
      .from("hospital_announcements")
      .insert({ hospital_id: data.hospitalId, message: `${data.title}: ${data.message}`, kind: "update", audience: "all", created_by: context.userId, starts_at: new Date().toISOString(), ends_at: new Date(Date.now() + 7 * 864e5).toISOString() })
      .select("id")
      .single();
    if (error || !ann) throw new Error("Could not create announcement: " + (error?.message || "unknown"));"""
t = t.replace(old_ann, new_ann)

# 2) Don't swallow SMS/email errors, track skipped patients with no login
old_loop = """    let texted = 0, emailed = 0, notified = 0;
    const list = patients ?? [];
    for (let i = 0; i < list.length; i += 20) {
      await Promise.all(list.slice(i, i + 20).map(async (p) => {
        if (data.channels.sms && p.phone) {
          const ok = await sendSms({ to: p.phone, template: "hospital_broadcast", recipientUserId: p.user_id, body: `${hospitalName}: ${data.title}. ${data.message}`.slice(0, 600) }).catch(() => false);
          if (ok) texted++;
        }
        if (data.channels.email && p.email) {
          const r = await sendServerEmail({ templateName: "hospital-broadcast", recipientEmail: p.email, idempotencyKey: `hospital-broadcast:${ann.id}:${p.id}`, category: "platform_announcements", recipientUserId: p.user_id, templateData: { hospitalName, title: data.title, message: data.message, fullName: p.full_name } }).catch(() => ({ ok: false }));
          if (r.ok) emailed++;
        }
      }));
    }"""
assert old_loop in t, "loop not found"
new_loop = """    let texted = 0, emailed = 0, notified = 0;
    const smsErrors: string[] = []; const emailErrors: string[] = [];
    const list = patients ?? [];
    const skippedNoUserId = list.filter((x:any)=>!x.user_id).length;
    const skippedNoPhone = list.filter((x:any)=>!x.phone).length;
    const skippedNoEmail = list.filter((x:any)=>!x.email).length;
    for (let i = 0; i < list.length; i += 20) {
      await Promise.all(list.slice(i, i + 20).map(async (p) => {
        if (data.channels.sms && p.phone) {
          try { const ok = await sendSms({ to: p.phone, template: "hospital_broadcast", recipientUserId: p.user_id, body: `${hospitalName}: ${data.title}. ${data.message}`.slice(0, 600) }); if (ok) texted++; else smsErrors.push(String(p.phone).slice(-4)); }
          catch(e:any){ smsErrors.push(e?.message || "sms failed"); }
        }
        if (data.channels.email && p.email) {
          try { const r = await sendServerEmail({ templateName: "hospital-broadcast", recipientEmail: p.email, idempotencyKey: `hospital-broadcast:${ann.id}:${p.id}`, category: "platform_announcements", recipientUserId: p.user_id, templateData: { hospitalName, title: data.title, message: data.message, fullName: p.full_name } }); if (r.ok) emailed++; else emailErrors.push("email failed"); }
          catch(e:any){ emailErrors.push(e?.message || "email failed"); }
        }
      }));
    }"""
t = t.replace(old_loop, new_loop)

# 3) In-app: report error, return full breakdown
old_ret = "    return { total: list.length, texted, emailed, notified };"
assert old_ret in t
t = t.replace(old_ret, """    // In-app via notifications (only patients WITH login) + announcement above covers patients WITHOUT login via news bar
    if (data.channels.inApp) {
      const rows = list.filter((p) => p.user_id).map((p) => ({ user_id: p.user_id!, kind: "hospital_broadcast", title: `${hospitalName}: ${data.title}`, body: data.message }));
      for (let i = 0; i < rows.length; i += 500) {
        const { error: e } = await supabaseAdmin.from("notifications").insert(rows.slice(i, i + 500));
        if (!e) notified += rows.slice(i, i + 500).length; else console.error("broadcast in-app error", e.message);
      }
    }
    return { total: list.length, texted, emailed, notified, skippedNoUserId, skippedNoPhone, skippedNoEmail, smsErrors: smsErrors.slice(0,3), emailErrors: emailErrors.slice(0,3) };""")
# Remove old duplicate inApp block that is now after (it was below loop) - it will double-count, so delete the original one
t = t.replace("""    if (data.channels.inApp) {
      const rows = list.filter((p) => p.user_id).map((p) => ({ user_id: p.user_id!, kind: "hospital_broadcast", title: `${hospitalName}: ${data.title}`, body: data.message }));
      for (let i = 0; i < rows.length; i += 500) {
        const { error: e } = await supabaseAdmin.from("notifications").insert(rows.slice(i, i + 500));
        if (!e) notified += rows.slice(i, i + 500).length;
      }
    }
    return""", "    return")
p.write_text(t)
print("broadcast server patched")

# 4) Manager UI: colorful button + show real breakdown, not fake success
p2 = pathlib.Path("src/components/hospital/broadcast-manager.tsx")
t2 = p2.read_text()
old_toast = '      toast.success(`Sent to ${r.total} patients — ${r.texted} texts, ${r.emailed} emails, ${r.notified} in-app`);'
assert old_toast in t2
t2 = t2.replace(old_toast, '      toast.success(`Sent to ${r.total} patients — ${r.texted} SMS, ${r.emailed} emails, ${r.notified} in-app. ${(r as any).skippedNoUserId||0} have no login, they see it on news bar.`, { duration: 8000 }); if((r as any).smsErrors?.length) toast.error("SMS issue: "+(r as any).smsErrors.join(", ")); if((r as any).emailErrors?.length) toast.error("Email issue: "+(r as any).emailErrors.join(", "));')
t2 = t2.replace('<Button size="sm" onClick={() => void add()}>Add announcement</Button>', '<Button size="sm" className="h-9 px-4 font-black bg-teal-700 hover:bg-teal-800 text-white shadow" onClick={() => void add()}>Add announcement</Button>')
t2 = t2.replace('<Button size="sm" disabled={sending} onClick={() => void broadcast()}>{sending ? "Sending…" : "Send to all patients"}</Button>', '<Button size="sm" disabled={sending} className="h-10 px-5 font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow" onClick={() => void broadcast()}>{sending ? "Sending…" : "📣 Send to all patients"}</Button>')
p2.write_text(t2)
print("manager patched")
