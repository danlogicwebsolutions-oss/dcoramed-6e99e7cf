
  return (
    <div className="min-h-screen bg-[#eef6f3]">
      {/* MAIN CONTENT - YOUR ORIGINAL TRIAGE LOGIC KEPT 100% */}
      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-6">
          <div className="bg-[#0f766e] text-white rounded-3xl p-6 flex justify-between gap-4">
            <div><div className="text-teal-200 text-xs font-bold uppercase flex items-center gap-2"><Activity className="w-4 h-4"/>{hospitalName} • NURSING {selectedRow ? `• ${selectedRow.patient?.full_name}` : ""}</div>
            <h1 className="text-2xl font-black">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name}` : "Patient Triage & Vitals"}</h1>
            <p className="text-teal-100 text-xs mt-1">{selectedRow ? `File: ${selectedRow.patient?.mrn || selectedRow.patient?.hospital_file_number} • Phone: ${selectedRow.patient?.phone || "—"} • ${selectedRow.chief_complaint || "No complaint at reception"}` : "Click patient in pending work → open single vitals page with seeded options"}</p></div>
            <Button onClick={load} variant="outline" className="bg-teal-800 text-white border-teal-600 text-xs font-bold gap-2"><RefreshCw className={`w-3.5 h-3.5 ${loading?'animate-spin':''}`}/>Refresh ({rows.length})</Button>
          </div>

          <Tabs value={tab} onValueChange={setTab} className="space-y-6">
            <TabsList className="bg-white p-1.5 rounded-2xl border flex gap-1 h-auto"><TabsTrigger value="dashboard" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">Dashboard - Pending Work ({rows.length})</TabsTrigger><TabsTrigger value="triage" className="rounded-xl text-xs font-bold data-[state=active]:bg-[#0f766e] data-[state=active]:text-white">{selectedRow ? `Vitals: ${selectedRow.patient?.full_name?.split(" ")[0]}` : "Triage"}</TabsTrigger></TabsList>

            <TabsContent value="dashboard">
              <DepartmentDashboard title="Nursing Triage" loading={loading} error={loadError} onRetry={() => void load()} metrics={[
                { label: "Awaiting Triage", count: rows.length, detail: "Open", icon: HeartPulse, onOpen: () => {} },
                { label: "Today", count: rows.filter((r) => new Date(r.created_at).toDateString() === new Date().toDateString()).length, detail: "Today", icon: Clock3, onOpen: () => {} },
                { label: "Patients Waiting", count: rows.length, detail: "Worklist", icon: Users, onOpen: () => {} },
                { label: "Complaints", count: rows.filter((r) => Boolean(r.chief_complaint)).length, detail: "With complaint", icon: ClipboardCheck, onOpen: () => {} },
              ]} tasks={rows.map((r) => ({ id: r.id, title: `${r.patient?.full_name} · ${r.patient?.mrn || r.patient?.hospital_file_number}`, detail: r.chief_complaint ?? "Vitals pending", onOpen: () => pickPatient(r.id) }))} />
              <Card className="mt-4 rounded-2xl"><CardHeader className="pb-2"><CardTitle className="text-sm font-black">Pending work - Click to open single patient</CardTitle></CardHeader><CardContent className="space-y-2">{rows.length===0?<p className="text-xs text-slate-400">No pending work</p>:rows.map(r=><div key={r.id} onClick={()=>pickPatient(r.id)} className="p-3 rounded-xl border hover:bg-teal-50 hover:border-teal-200 cursor-pointer flex justify-between"><div><p className="text-sm font-bold">{r.patient?.full_name} · {r.patient?.mrn || r.patient?.hospital_file_number}</p><p className="text-[11px] text-slate-500">{r.chief_complaint || "Vitals and triage pending"}</p></div><Badge className="bg-teal-600 text-white text-[10px] h-fit">OPEN</Badge></div>)}</CardContent></Card>
            </TabsContent>

            <TabsContent value="triage" className="space-y-4">
              {selectedRow ? <><Button size="sm" variant="outline" className="rounded-full text-xs gap-2" onClick={()=>{ setSelectedId(null); setTab("dashboard"); }}><ArrowLeft className="w-3.5 h-3.5"/>Back to Pending Work ({rows.length})</Button><TriageCard key={selectedRow.id} row={selectedRow} hospitalId={hospitalId!} onDone={async()=>{ setSelectedId(null); setTab("dashboard"); await load(); }} /></> :
              <Card className="rounded-2xl"><CardContent className="p-12 text-center"><p className="text-sm font-bold">No patient selected</p><p className="text-xs text-slate-400">Go to Dashboard → Pending work → Click patient</p><Button size="sm" className="mt-4 rounded-full bg-[#0f766e]" onClick={()=>setTab("dashboard")}>Go to Pending Work</Button></CardContent></Card>}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function TriageCard({ row, hospitalId, onDone }: { row: Row; hospitalId: string; onDone: () => Promise<void> }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(advance: boolean) {
    setBusy(true);
    try {
      const payload: any = { hospital_id: hospitalId, encounter_id: row.id, notes: notes.trim() || null };
      for (const k in VITAL_SEED) {
        const raw = values[k];
        if (raw !== undefined && raw !== "" && raw !== "-") {
          const n = Number(raw); if (!isNaN(n)) payload[k] = n;
        }
      }
      const { error } = await supabase.from("hospital_vitals").insert(payload);
      if (error) throw error;
      if (advance) {
        const { error: e2 } = await supabase.from("hospital_encounters").update({ stage: "doctor", status: "open" }).eq("id", row.id).eq("hospital_id", hospitalId);
        if (e2) throw e2;
      }
      toast.success(advance ? `✅ ${row.patient?.full_name} → Doctor` : "Vitals saved");
      setValues({}); setNotes(""); await onDone();
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  }

  return (
    <Card id={`triage-${row.id}`} className="rounded-2xl border-2 border-teal-200 shadow-sm overflow-hidden">
      <CardHeader className="bg-teal-50/70 border-b pb-4"><CardTitle className="text-base font-black flex items-center gap-2"><HeartPulse className="h-5 w-5 text-[#0f766e]"/>{row.patient?.full_name} · {row.patient?.mrn || row.patient?.hospital_file_number} <Badge className="bg-[#0f766e] text-white text-[10px] ml-2">Single Patient Mode - Seeded Options</Badge></CardTitle><p className="text-xs text-slate-500">Chief Complaint: <span className="text-slate-800">{row.chief_complaint || "No complaint recorded"}</span> • Phone: {row.patient?.phone || "—"} • Select chip or type to edit</p></CardHeader>
      <CardContent className="p-6 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(VITAL_SEED).map(([key, cfg]) => (
            <div key={key} className="space-y-2 p-3 rounded-2xl border bg-slate-50/50">
              <Label className="text-xs font-black text-slate-700">{cfg.label}</Label>
              <Input inputMode="decimal" className="bg-white font-mono text-sm h-11 rounded-xl border-slate-200" value={values[key] ?? ""} onChange={(e) => setValues({ ...values, [key]: e.target.value })} placeholder={cfg.placeholder} list={`${row.id}-${key}-list`} />
              <datalist id={`${row.id}-${key}-list`}>{cfg.options.map(o => <option key={o} value={o}/>)}</datalist>
              <div className="flex flex-wrap gap-1">
                {cfg.options.slice(0,6).map(opt => (
                  <button key={opt} type="button" onClick={()=>setValues({...values, [key]: opt})} className={`text-[11px] px-2 py-1 rounded-full border transition ${values[key]===opt ? "bg-[#0f766e] text-white border-teal-700" : "bg-white hover:bg-teal-50 border-slate-200 text-slate-600"}`}>{opt}{cfg.unit}</button>
                ))}
                <button type="button" onClick={()=>setValues({...values, [key]: ""})} className="text-[11px] px-2 py-1 rounded-full border bg-white text-slate-400">Clear</button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-black">Triage Observations & Notes - click to seed</Label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {TRIAGE_NOTES_SEED.map(n => (
              <button key={n} type="button" onClick={()=>setNotes(prev => prev ? `${prev} | ${n}` : n)} className="text-[11px] px-2.5 py-1 rounded-full border bg-white hover:bg-amber-50 border-amber-100 text-slate-700 text-left">{n}</button>
            ))}
          </div>
          <Textarea rows={3} className="bg-white text-sm rounded-xl" placeholder="Enter clinical notes or observations... or click chips above to seed, then edit" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button size="sm" variant="outline" className="rounded-xl text-xs font-bold border-slate-200 h-11" disabled={busy} onClick={() => save(false)}>Save Vitals Only</Button>
          <Button size="sm" className="bg-[#0f766e] hover:bg-teal-800 text-white rounded-xl text-sm font-bold shadow-md h-11 px-6" disabled={busy} onClick={() => save(true)}><SendHorizontal className="w-4 h-4 mr-2"/>{busy ? "Sending..." : "Save & Send to Doctor → Back to List"}</Button>
        </div>
        <p className="text-[11px] text-slate-400">Seeded options are selectable chips - click to fill, then you can edit the box. Datalist also allows typing.</p>
      </CardContent>
    </Card>
  );
}
