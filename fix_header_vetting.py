import pathlib

# === PATCH 1: Remove top header in route.tsx, keep sidebar toggle floating ===
p = pathlib.Path("src/routes/_authenticated/route.tsx")
t = p.read_text()
start = t.find('<header className="sticky top-0')
end = t.find('</header>', start)
if start == -1:
    print("❌ header not found")
else:
    old = t[start:end+len('</header>')]
    # Replace with a tiny floating sidebar toggle only - no D-CORAMED, no search, no Live Sync
    new = '''<div className="sticky top-0 z-20 p-2"><SidebarTrigger className="rounded-md border bg-background shadow-sm" /></div>'''
    t = t[:start] + new + t[end+len('</header>'):]
    p.write_text(t)
    print("✅ Top header removed - sidebar toggle kept floating")

# === PATCH 2: Fix NHIS/HMO Vetting ===
p2 = pathlib.Path("src/routes/_authenticated/hospital-nhis-vetting.tsx")
v = p2.read_text()

# 2a. Fix insurance check - HMO() default "NHIS" broke it. Real check: payer_type OR hmo_name OR nhis_id present
old_isnhis = '''  const isNhis=(pat:any,r:any)=>{ if(!pat) return true; return !(!HMO(pat) || HMO(pat)==="NHIS" && !ENROLLEE(pat) ? false : false) && String(pat.payer_type||r?.payer_type||"").toLowerCase()!=="private"; };'''
new_isnhis = '''  const isInsurancePatient=(pat:any,r:any)=>{ if(!pat) return true; const pt=String(pat.payer_type||r?.payer_type||"").toLowerCase(); if(["nhis","hmo","nhia"].includes(pt)) return true; if(pt==="private" && !pat.hmo_name && !pat.hmo_company && !pat.hmo_provider && !pat.nhis_id && !pat.hmo_enrollee_id) return false; if(pat.hmo_name||pat.hmo_company||pat.nhis_id||pat.hmo_enrollee_id) return true; return pt!=="private"; };'''
if old_isnhis in v:
    v = v.replace(old_isnhis, new_isnhis)
    print("✅ isInsurancePatient fixed")

# 2b. Expand pharmacy filter - show ALL pending, not just narrow release_status list
old_pharm = '''  const pharmacyItems=useMemo(()=>rx.filter((r:any)=>{ const pat=encMap[r.encounter_id]?.patient||patMap[r.hospital_patient_id]; if(pat && String(pat.payer_type||r.payer_type||"").toLowerCase()==="private" && !HMO(pat)) return false; return ["awaiting_vetting","pending_nhis_approval","awaiting_nhis","awaiting_nhis_vetting","sent_to_nhis","pharmacy_confirmed","awaiting_bill"].includes(String(r.release_status||r.status||"").toLowerCase()) || !!r.pharmacy_vetted_at || r.nhis_vetting_status==="pending"; })'''
new_pharm = '''  const pharmacyItems=useMemo(()=>rx.filter((r:any)=>{ const pat=encMap[r.encounter_id]?.patient||patMap[r.hospital_patient_id]; if(!isInsurancePatient(pat,r)) return false; const st=String(r.status||"").toLowerCase(); const rel=String(r.release_status||"").toLowerCase(); const vet=String(r.nhis_vetting_status||"").toLowerCase(); if(["approved","approved_nhis","vetted","dispensed","rejected","rejected_nhis","cancelled"].includes(st) || ["approved","rejected"].includes(vet)) return false; if(vet==="pending") return true; return ["awaiting_vetting","pending","pending_vetting","pending_nhis_approval","awaiting_nhis","awaiting_nhis_vetting","sent_to_nhis","pharmacy_confirmed","awaiting_bill","requested","awaiting_pharmacy","awaiting_release"].includes(rel) || ["awaiting_vetting","pending","pending_vetting","pending_nhis_approval","awaiting_nhis"].includes(st) || !!r.pharmacy_vetted_at; })'''
if old_pharm in v:
    v = v.replace(old_pharm, new_pharm)
    print("✅ Pharmacy filter expanded - all pending show")

# 2c. Expand diag filter - show ALL pending diag for insurance patients
old_diag = '''  const diagItems=useMemo(()=>diag.filter((d:any)=>["requested","pending_vetting","pending","pending_nhis_approval","awaiting_vetting","awaiting_nhis","awaiting_nhis_vetting"].includes(String(d.status||d.release_status||"").toLowerCase()) || d.nhis_vetting_status==="pending")'''
new_diag = '''  const diagItems=useMemo(()=>diag.filter((d:any)=>{ const pat=encMap[d.encounter_id]?.patient||patMap[d.hospital_patient_id]||patMap[d.patient_id]; if(!isInsurancePatient(pat,d)) return false; const st=String(d.status||"").toLowerCase(); const vet=String(d.nhis_vetting_status||"").toLowerCase(); if(["approved","approved_nhis","vetted","rejected","rejected_nhis","cancelled","completed","done"].includes(st) || ["approved","rejected"].includes(vet)) return false; return true; })'''
if old_diag in v:
    v = v.replace(old_diag, new_diag)
    print("✅ Diag filter expanded - all pending show")

# 2d. FIX vetRequest - Approve must WRITE to DB + copay-only, Reject must work for PHARMACY + DIAGNOSTIC
old_vet = v[v.find('  const vetRequest'):v.find('  const vetOne')]
new_vet = '''  const vetRequest = async (it: any, approve: boolean, reason: string) => {
    if (!hospitalId) throw new Error("Hospital access is required");
    const copayNote = "Approved by NHIS/HMO Desk - Patient pays COPAY ONLY (10%), HMO/NHIS covers 90%.";
    if (it.kind === "PHARMACY") {
      if (approve) {
        const { error } = await supabase.from("hospital_prescriptions").update({ nhis_vetting_status: "approved", status: "approved", release_status: "awaiting_bill", vetted_at: new Date().toISOString(), vetting_note: copayNote, copay_percent: 10 } as never).eq("id", it.id);
        if (error) throw error;
      } else {
        // Try RPC first, fallback to direct update if RPC missing
        const { error: rpcErr } = await supabase.rpc("hms_reject_insurance_rx", { _hospital_id: hospitalId, _rx_id: it.id, _reason: reason });
        if (rpcErr) { const { error } = await supabase.from("hospital_prescriptions").update({ nhis_vetting_status: "rejected", status: "rejected_nhis", release_status: "rejected", vetting_note: reason } as never).eq("id", it.id); if (error) throw error; }
      }
    } else {
      // DIAGNOSTIC - Lab / Radiology
      if (approve) {
        const { error } = await supabase.from("hospital_diagnostic_orders").update({ nhis_vetting_status: "approved", status: "approved", release_status: "awaiting_bill", vetted_at: new Date().toISOString(), vetting_note: copayNote } as never).eq("id", it.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("hospital_diagnostic_orders").update({ nhis_vetting_status: "rejected", status: "rejected_nhis", release_status: "rejected", vetting_note: reason } as never).eq("id", it.id);
        if (error) throw error;
      }
    }
  };
'''
if old_vet:
    v = v.replace(old_vet, new_vet)
    print("✅ vetRequest fixed - Approve writes DB + copay-only, Reject works for Pharmacy + Diag")

# 2e. Fix vetGroupReady - approve ALL ready items, not just first + navigate away
old_group = v[v.find('  const vetGroupReady'):v.find('  const go=')]
new_group = '''  const vetGroupReady=async(g:any)=>{ const ready=g.items.filter((x:any)=>x.ready); if(!ready.length) return alert("No ready services - Pharmacy has not sent drugs yet."); if(!confirm(`Approve ALL READY for ${g.patient}? (${ready.length}) - Patient pays COPAY ONLY (10%)`)) return; setBusy(g.key); try{ for(const it of ready){ await vetRequest(it,true,note); } await load(); alert(`Approved ${ready.length} service(s) - Copay only (10%)`); }catch(e:any){ alert(e.message); } setBusy(null); };
'''
if old_group:
    v = v.replace(old_group, new_group)
    print("✅ vetGroupReady fixed - approves all ready, not just first")

# 2f. Fix vetOne - after approve, stay on page (no navigate to billing)
# vetOne already calls load() after vetRequest, so with fixed vetRequest it stays. Just ensure busy handling ok.

p2.write_text(v)
print("Done - vetting patched")
