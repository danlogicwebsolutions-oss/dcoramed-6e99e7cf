");
      setFollowupText("");
      setRxSent(false); setDiagSent(false); setAiSuggestions([]); setPrevDiagnoses([]); setPrevOrders([]); setPrevNotes([]); setSentRxList([]); setSentDiagList([]);
      await load(); await loadDiagStats();
    } catch (e: any) { console.error(e); toast.error(e.message || "Failed"); }
    finally { setSaving(false); }
  };

  if (loading) return (<HospitalPortalShell ctx={ctx} title="Doctor Work Station" allowed={["hospital_admin", "doctor"]}><div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div></HospitalPortalShell>);

  const filteredQueue = queue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredReview = reviewQueue.filter((q: any) => (q.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const filteredOnline = onlineQueue.filter((o: any) => (onlineFilter === "all" || (onlineFilter === "online_consult" && o.is_online_consult) || (onlineFilter === "hospital_visit" && o.is_hospital_visit)) && (o.patient?.full_name || "").toLowerCase().includes(search.toLowerCase()));
  const pat = selected?.patient || {};
  const patAge = calcAge(pat);
  const patHmo = pat.hmo_name || pat.hmo_label || pat.hmo_provider || pat.hmo_company || pat.hmo || (selected?.is_online_booking ? "Online Paid" : "Private");
  const patMRN = pat.mrn || pat.patient_code || pat.file_number || pat.id?.slice(0, 8) || "";
  const patPhone = pat.phone || pat.phone_number || pat.contact || "";
  const patGender = pat.gender || pat.sex || "";
  const patHeader = selected ? `${pat.full_name || "Patient"} - ${patHmo}` : "";
  const isFemale = String(patGender || "").toLowerCase().startsWith("f");
  const openDiagnosisRecords = () => {
    const scope = statsTab;
    const patientId = scope === "patient" ? (selected?.patient?.id || "") : "";
    window.location.href = `/hospital-diagnosis-records?scope=${scope}&filter=all${patientId ? `&patient=${patientId}` : ""}`;
  };
  const SERVICES = [
    { key: "Admission", label: "Admission", desc: "Admit to ward", icon: BedDouble, bg: "bg-red-50 border-red-200 text-red-700", iconBg: "bg-red-500" },
    { key: "Oxygen", label: "Oxygen", desc: "O2 therapy", icon: Wind, bg: "bg-sky-50 border-sky-200 text-sky-700", iconBg: "bg-sky-500" },
    { key: "IV Fluids", label: "IV Fluids", desc: "Drip / infusion", icon: Droplets, bg: "bg-blue-50 border-blue-200 text-blue-700", iconBg: "bg-blue-600" },
    ...(isFemale ? [{ key: "Antenatal", label: "Antenatal", desc: "ANC visit", icon: Baby, bg: "bg-pink-50 border-pink-200 text-pink-700", iconBg: "bg-pink-500" }] : []),
    { key: "Immunization", label: "Immunization", desc: "Vaccines", icon: Syringe, bg: "bg-emerald-50 border-emerald-200 text-emerald-700", iconBg: "bg-emerald-500" },
    { key: "Nebulization", label: "Nebulization", desc: "Nebuliser", icon: Wind, bg: "bg-cyan-50 border-cyan-200 text-cyan-700", iconBg: "bg-cyan-500" },
    { key: "Wound Dressing", label: "Wound Dressing", desc: "Dressing", icon: Bandage, bg: "bg-amber-50 border-amber-200 text-amber-700", iconBg: "bg-amber-500" },
    { key: "Catheterization", label: "Catheter", desc: "Urinary catheter", icon: Droplets, bg: "bg-orange-50 border-orange-200 text-orange-700", iconBg: "bg-orange-500" },
    { key: "Blood Transfusion", label: "Blood Transfusion", desc: "Blood / pint", icon: Heart, bg: "bg-rose-50 border-rose-200 text-rose-700", iconBg: "bg-rose-600" },
    { key: "Observation", label: "Observation", desc: "Observe 4-24h", icon: Eye, bg: "bg-indigo-50 border-indigo-200 text-indigo-700", iconBg: "bg-indigo-500" },
    { key: "Isolation", label: "Isolation", desc: "Isolate patient", icon: ShieldCheck, bg: "bg-yellow-50 border-yellow-200 text-yellow-700", iconBg: "bg-yellow-500" },
    { key: "ECG", label: "ECG", desc: "Heart tracing", icon: Activity, bg: "bg-teal-50 border-teal-200 text-teal-700", iconBg: "bg-teal-500" },
    { key: "Physiotherapy", label: "Physiotherapy", desc: "Physio session", icon: Activity, bg: "bg-lime-50 border-lime-200 text-lime-700", iconBg: "bg-lime-500" },
    { key: "Counselling", label: "Counselling", desc: "Counsel patient", icon: HandHeart, bg: "bg-violet-50 border-violet-200 text-violet-700", iconBg: "bg-violet-500" },
    { key: "Surgery Referral", label: "Surgery Referral", desc: "Refer to theatre", icon: Scissors, bg: "bg-slate-50 border-slate-200 text-slate-700", iconBg: "bg-slate-600" },
    { key: "Dialysis", label: "Dialysis", desc: "Dialysis session", icon: Zap, bg: "bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700", iconBg: "bg-fuchsia-500" },
    { key: "Blood Sugar Check", label: "Blood Sugar", desc: "RBS / FBS", icon: Droplets, bg: "bg-green-50 border-green-200 text-green-700", iconBg: "bg-green-500" }
  ];

  return (
    <HospitalPortalShell ctx={ctx} title="Doctor Dashboard" description="Clinical consultations and patient care" allowed={["hospital_admin", "hospital_it", "doctor", "hospital_doctor"]}>
      <div className="min-h-[70vh]">
        <div className="bg-[#FFFFFF] min-w-0 rounded-[26px]">
          <div className="p-4 lg:p-5 space-y-5">
            <div className="flex justify-end">
              <button onClick={openDiagnosisRecords} className="flex items-center gap-2 bg-[#0056D2] hover:bg-[#0046B0] text-white font-black text-[13px] px-5 py-2.5 rounded-full shadow-lg">
                <BarChart3 className="w-4 h-4" /> Diagnosis Statistics and AI Health Predict
              </button>
            </div>

            {view !== "consult" && (
              <div className="rounded-[22px] p-[1.5px] bg-gradient-to-r from-blue-600 via-blue-600 to-cyan-600 shadow-xl">
                <div className="rounded-[20px] bg-gradient-to-br from-[#0056D2] via-[#0056D2] to-[#0056D2] p-5 text-white">
                  <div className="flex flex-col md:flex-row justify-between gap-3">
                    <div>
                      <div className="text-blue-100 text-[11px] font-black uppercase flex items-center gap-2"><BarChart3 className="w-4 h-4" /> Doctor Analytics</div>
                      <h1 className="text-[20px] font-black mt-1 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-yellow-300" /> {view === "review" ? "Waiting for Review" : "Doctor Dashboard"}</h1>
                    </div>
                    <Button onClick={load} size="sm" className="rounded-full bg-white text-[#0056D2] font-black h-9 text-xs"><BarChart3 className="w-3 h-3 mr-1" /> Refresh</Button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
                    <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4 cursor-pointer hover:bg-white/20 transition">
                      <div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Live Queue</p><Users className="w-4 h-4 text-yellow-300" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.queue}</p><p className="text-[10px] text-blue-100">Walk-in</p>
                    </div>
                    <div onClick={() => { setView("queue"); setSelected(null); }} className="rounded-2xl bg-green-500/20 backdrop-blur border border-green-300/40 p-4 cursor-pointer hover:bg-green-500/30 transition">
                      <div className="flex justify-between"><p className="text-[11px] text-green-100 font-bold uppercase flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Online Booked</p><Video className="w-4 h-4 text-green-300" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.online}</p><p className="text-[10px] text-green-100">{analytics.onlineConsult} Virtual - {analytics.onlineVisit} Visit</p>
                    </div>
                    <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl backdrop-blur border p-4 cursor-pointer transition bg-white/10 border-white/20 hover:bg-white/20">
                      <div className="flex justify-between"><p className="text-[11px] text-green-100 font-bold uppercase flex items-center gap-1"><Bell className="w-3.5 h-3.5" /> Results Ready</p><CheckCircle className="w-4 h-4 text-green-300" /></div>
                      <p className="text-[32px] font-black mt-1">{resultsReady.length}</p>
                      <p className="text-[10px] text-green-100 mt-1 leading-tight">{resultsReady.length > 0 ? `${resultsReadyNames.slice(0, 2).join(", ")}` : "No result ready"}</p>
                    </div>
                    <div onClick={() => { setView("review"); setSelected(null); }} className="rounded-2xl bg-amber-500/20 backdrop-blur border border-amber-300/30 p-4 cursor-pointer hover:bg-amber-500/30 transition">
                      <div className="flex justify-between"><p className="text-[11px] text-amber-200 font-bold uppercase">Waiting Review</p><EyeIcon className="w-4 h-4 text-amber-300" /></div>
                      <p className="text-[32px] font-black mt-1">{reviewQueue.length}</p>
                    </div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4">
                      <div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Today Seen</p><CheckCircle className="w-4 h-4 text-blue-200" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.todaySeen}</p>
                    </div>
                    <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 p-4">
                      <div className="flex justify-between"><p className="text-[11px] text-blue-100 font-bold uppercase">Diagnoses Today</p><ClipboardList className="w-4 h-4 text-cyan-300" /></div>
                      <p className="text-[32px] font-black mt-1">{analytics.diagnoses}</p>
                    </div>
                  </div>
                  {resultsReady.length > 0 && (
                    <div className="mt-3 bg-white text-slate-800 rounded-xl px-3 py-2 text-[12px] font-bold flex flex-wrap gap-2 items-center">
                      <span className="text-green-700">Result Ready:</span>
                      {resultsReadyNames.slice(0, 5).map((n: string, i: number) => (<span key={i} className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full text-[11px]">{n} - result ready</span>))}
                      <button onClick={() => setView("review")} className="ml-auto bg-[#0056D2] text-white px-3 py-1 rounded-full text-[11px] font-black">Go to Review</button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {pharmacyReview.length > 0 && view === "queue" && (
              <div className="m-3 p-3 rounded-xl border-2 border-amber-400 bg-amber-50">
                <div className="flex justify-between items-center"><p className="font-black text-sm text-amber-900">Pharmacy Review - {pharmacyReview.length} drug(s) sent back</p><Badge className="bg-amber-500 text-white">{pharmacyReview.length}</Badge></div>
                <div className="mt-2 space-y-2">
                  {pharmacyReview.map((rx: any) => (
                    <div key={rx.id} className="bg-white rounded-lg border p-2 flex flex-col md:flex-row md:items-center gap-2 justify-between">
                      <div className="text-[12px]">
                        <p className="font-bold">{rx.patient?.full_name || "Patient"} - {rx.patient?.mrn || ""} - <span className="uppercase">{rx.payer_type}</span></p>
                        <p><b>{rx.medication}</b> - {rx.dosage} {rx.frequency} x {rx.quantity}</p>
                        {rx.pharmacy_note && <p className="text-amber-700 italic text-[11px]">Pharmacy: {rx.pharmacy_note}</p>}
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-[#0056D2] text-white shadow" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyAccept(rx)}>Accept to Pharmacy</Button>
                        <Button size="sm" variant="outline" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" onClick={() => pharmacyOpenPatient(rx)}>Replace</Button>
                        <Button size="sm" variant="destructive" className="h-9 px-3 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white shadow" disabled={pharmacyBusy === rx.id} onClick={() => pharmacyCancel(rx)}>Cancel</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {view === "queue" && !selected && (
              <>
                <Card className="rounded-[22px] border-green-200 shadow-xl overflow-hidden">
                  <CardHeader className="bg-green-50 border-b flex flex-row justify-between py-3">
                    <CardTitle className="text-sm font-black flex items-center gap-2"><Video className="w-4 h-4 text-green-600" /> Online / Virtual Consultations - Paid ({filteredOnline.length}) {onlineLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</CardTitle>
                    <div className="flex gap-1.5 items-center">
                      <div className="flex bg-white rounded-full border p-0.5 text-[11px] font-black">
                        <button onClick={() => setOnlineFilter("all")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "all" ? "bg-[#0056D2] text-white" : "text-slate-600"}`}>All ({onlineQueue.length})</button>
                        <button onClick={() => setOnlineFilter("online_consult")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "online_consult" ? "bg-green-600 text-white" : "text-slate-600"}`}>Virtual ({analytics.onlineConsult})</button>
                        <button onClick={() => setOnlineFilter("hospital_visit")} className={`px-2.5 py-1 rounded-full ${onlineFilter === "hospital_visit" ? "bg-blue-600 text-white" : "text-slate-600"}`}>Visit ({analytics.onlineVisit})</button>
                      </div>
                      <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search online..." className="h-8 w-36 rounded-full pl-8 text-xs" /></div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0 max-h-[420px] overflow-auto">
                    {filteredOnline.length === 0 ? (
                      <div className="p-10 text-center"><Video className="w-10 h-10 mx-auto text-green-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No online booked consultation yet</p><p className="text-[11px] text-slate-400 mt-1">When a patient pays online, it will drop here automatically.</p></div>
                    ) : (
                      <div className="divide-y">
                        {filteredOnline.map((item: any) => {
                          const name = item.patient?.full_name || "Online Patient";
                          const isVisit = item.is_hospital_visit;
                          const waitingVitals = isVisit && item.status === "waiting_vitals";
                          return (
                            <div key={item.id} className="p-4 flex justify-between items-center hover:bg-green-50/50">
                              <div className="flex gap-3 items-center">
                                <div className={`h-11 w-11 rounded-xl grid place-items-center font-bold text-xs text-white ${isVisit ? "bg-blue-600" : "bg-green-600"}`}>{name.charAt(0)}</div>
                                <div>
                                  <p className="text-sm font-black flex flex-wrap gap-1.5 items-center">{name}{isVisit ? <Badge className="bg-blue-600 text-white text-[9px]">HOSPITAL VISIT - PAID</Badge> : <Badge className="bg-green-600 text-white text-[9px]">ONLINE / VIRTUAL - PAID</Badge>}{waitingVitals && <Badge className="bg-amber-500 text-white text-[9px]">AT NURSE - VITALS</Badge>}</p>
                                  <p className="text-[11px] text-slate-500">{item.chief_complaint || "Online Consultation"} - {item.appointment_date ? new Date(item.appointment_date).toLocaleDateString() : ""} {item.appointment_time || ""} - Paid: N{Number(item.amount_paid || 0).toLocaleString()}</p>
                                  <p className="text-[11px] text-slate-500">{item.waiting_stage} - {item.patient?.phone || ""} - {item.patient?.hmo_name || "Online Paid"}</p>
                                </div>
                              </div>
                              <div className="flex gap-1.5 shrink-0">
                                {waitingVitals ? <Button size="sm" disabled className="rounded-full bg-slate-200 text-slate-500 text-xs font-black h-9 px-4">At Nurse</Button> : <Button size="sm" className={`rounded-full text-white text-xs font-black h-9 px-5 shadow ${isVisit ? "bg-blue-600 hover:bg-blue-700" : "bg-green-600 hover:bg-green-700"}`} onClick={() => handleOpenOnlinePatient(item)}><Video className="w-3.5 h-3.5 mr-1.5" /> {isVisit ? "OPEN VISIT" : "START VIRTUAL"}</Button>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card className="rounded-[22px] border-slate-200 shadow-xl">
                  <CardHeader className="bg-slate-50 border-b flex flex-row justify-between py-3">
                    <CardTitle className="text-sm font-black flex items-center gap-2"><Play className="w-4 h-4 fill-blue-600" /> Live Queue - Walk-in ({filteredQueue.length})</CardTitle>
                    <div className="relative"><Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="h-8 w-40 rounded-full pl-8 text-xs" /></div>
                  </CardHeader>
                  <CardContent className="p-0 max-h-[600px] overflow-auto">
                    {filteredQueue.length === 0 ? (
                      <div className="p-16 text-center"><Stethoscope className="w-10 h-10 mx-auto text-slate-300 mb-3" /><p className="text-sm text-slate-500 font-bold">No walk-in patients in queue</p></div>
                    ) : (
                      <div className="divide-y">
                        {filteredQueue.map((item: any) => {
                          const name = item.patient?.full_name || "Patient";
                          const hmo = item.patient?.hmo_name || "Private";
                          return (
                            <div key={item.id} className="p-4 flex justify-between items-center hover:bg-[#00A69C]/50 transition">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-xl overflow-hidden bg-[#00A69C] text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div>
                                <div><p className="text-sm font-black">{name} <Badge variant="outline" className="text-[9px]">WALK-IN - {hmo}</Badge></p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Consult"}</p></div>
                              </div>
                              <Button size="sm" className="rounded-full bg-[#00A69C] hover:bg-[#00857D] text-white text-xs font-black h-9 px-5 shadow" onClick={() => handleOpenPatient(item)}><Eye className="w-3.5 h-3.5 mr-1.5" /> OPEN</Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {view === "review" && !selected && (
              <Card className="rounded-[22px] border-amber-200 shadow-xl">
                <CardHeader className="bg-amber-50 border-b flex flex-row justify-between py-3">
                  <CardTitle className="text-sm font-black flex items-center gap-2"><EyeIcon className="w-4 h-4 text-amber-600" /> Waiting for Review ({filteredReview.length}) {resultsReady.length > 0 && <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full">{resultsReady.length} Result(s) Ready</span>}</CardTitle>
                  <Button size="sm" variant="outline" className="rounded-full h-8 text-xs" onClick={() => setView("queue")}>Back to Queue</Button>
                </CardHeader>
                <CardContent className="p-0 max-h-[900px] overflow-auto">
                  {filteredReview.length === 0 ? (
                    <div className="p-16 text-center"><ClipboardList className="w-10 h-10 mx-auto text-amber-300 mb-3" /><p className="text-sm text-slate-600 font-bold">No patients waiting for review</p></div>
                  ) : (
                    <div className="divide-y">
                      {filteredReview.map((item: any) => {
                        const name = item.patient?.full_name || "Patient";
                        const isReady = resultsReady.some((r: any) => r.encounter_id === item.id);
                        const myRx = reviewRx.filter((r: any) => r.encounter_id === item.id);
                        const myOrd = reviewOrders.filter((o: any) => o.encounter_id === item.id);
                        return (
                          <div key={item.id} className="p-4 space-y-3 hover:bg-amber-50/50">
                            <div className="flex justify-between items-center">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-xl bg-amber-500 text-white grid place-items-center font-bold text-xs">{name.charAt(0)}</div>
                                <div><p className="text-sm font-black">{name} {isReady && <span className="bg-green-600 text-white text-[9px] px-1.5 py-0.5 rounded-full">RESULT READY</span>}</p><p className="text-[11px] text-slate-500">{item.chief_complaint || "Review"}</p></div>
                              </div>
                              <div className="flex gap-1.5">
                                <Button size="sm" className="rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-black h-9 px-5 shadow" onClick={() => handleOpenPatient(item)}><EyeIcon className="w-3.5 h-3.5 mr-1.5" /> REVIEW</Button>
                                <Button size="sm" variant="outline" className="rounded-full text-[11px] h-8 px-4 font-bold" onClick={() => window.location.href = `/hospital-patients?patient=${item.hospital_patient_id || item.patient?.id}`}>View Patient Profile</Button>
                              </div>
                            </div>
                            <div className="grid md:grid-cols-2 gap-3">
                              <div className="rounded-xl border bg-white p-3">
                                <p className="text-[11px] font-black">Prescriptions - Drugs Prescribed ({myRx.length})</p>
                                {myRx.length === 0 ? <p className="text-[11px] text-slate-400 mt-1">No drug prescribed yet - open review to add.</p> : myRx.map((r: any) => (<div key={r.id} className="flex justify-between text-[12px] border-b py-1.5"><span><b>{r.medication}</b> - {r.dosage} {r.frequency} x {r.quantity} - Dx: {r.diagnosis || "-"}</span><Badge className="bg-emerald-600 text-white text-[10px]">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                                <Button size="sm" className="mt-2 rounded-full bg-blue-600 text-white text-[11px] font-black h-8" onClick={() => handleOpenPatient(item)}>+ Add Prescription</Button>
                              </div>
                              <div className="rounded-xl border bg-white p-3">
                                <p className="text-[11px] font-black">Orders Sent - Lab / Scan / Procedure ({myOrd.length})</p>
                                {myOrd.length === 0 ? <p className="text-[11px] text-slate-400 mt-1">No order sent yet - open review to add.</p> : myOrd.map((o: any) => {
                                  const ready = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase());
                                  return (
                                    <div key={o.id} className="text-[12px] border-b py-1.5">
                                      <div className="flex justify-between"><span><b>{(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind}</b> - {o.order_kind}</span>{ready ? <Badge className="bg-green-600 text-white text-[10px]">RESULT READY</Badge> : <Badge className="bg-amber-500 text-white text-[10px]">{(o.status || "SENT").toUpperCase()}</Badge>}</div>
                                      {o.result_notes && <LabResultClean result_notes={o.result_notes} />}
                                      {o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[11px] text-blue-600 font-bold underline">View Scan Image</a>}
                                    </div>
                                  );
                                })}
                                <Button size="sm" className="mt-2 rounded-full bg-teal-600 text-white text-[11px] font-black h-8" onClick={() => handleOpenPatient(item)}>+ Add Order</Button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {view === "consult" && selected && (
              <Card className="rounded-[22px] border-blue-200 shadow-2xl bg-white border-2 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-50 border-b py-3 flex flex-row justify-between">
                  <div className="flex gap-3 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold mr-1" onClick={handleBackToQueue}>Go Back</Button>
                    <div className="h-14 w-14 rounded-2xl overflow-hidden bg-blue-600 text-white grid place-items-center font-black text-lg border-2 border-white shadow">{selected.patient?.full_name?.charAt(0)}</div>
                    <div>
                      <CardTitle className="text-[15px] font-black">{patHeader}</CardTitle>
                      <p className="text-[11px] text-slate-600 mt-0.5">MRN: {patMRN} - Age: {patAge ?? "-"} - Gender: {patGender || "-"} - Phone: {patPhone || "-"} - HMO: {patHmo} - {pat.blood_group ? `Blood: ${pat.blood_group} - ` : ""}Visit: {selected.id?.slice(0, 8)}</p>
                      <p className="text-[11px] text-slate-600">Complaint: {chiefComplaint || selected.chief_complaint || "General"}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 items-center">
                    <Button size="sm" variant="outline" className="rounded-full h-8 px-3 text-xs font-bold border-blue-300" onClick={() => setShowProfile(true)}>View Patient Profile</Button>
                    <Button size="icon" variant="ghost" className="rounded-full" onClick={handleBackToQueue}><X className="w-4 h-4" /></Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0 space-y-0">
                  <div className="p-4 pb-0">
                    <p className="text-[12px] font-black flex items-center gap-2 mb-2"><Sparkles className="w-4 h-4 text-violet-600" /> Other Services - Click any service for this patient</p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-2">
                      {SERVICES.map((s: any) => {
                        const Icon = s.icon;
                        return (
                          <button key={s.key} onClick={() => openService(s.key)} className={`rounded-2xl border-2 ${s.bg} p-3 text-left hover:shadow-lg hover:scale-[1.03] transition cursor-pointer`}>
                            <div className={`w-9 h-9 rounded-xl ${s.iconBg} text-white grid place-items-center mb-2`}><Icon className="w-5 h-5" /></div>
                            <p className="font-black text-[11px] leading-tight">{s.label}</p>
                            <p className="text-[10px] opacity-70 font-bold">{s.desc}</p>
                            <p className="text-[10px] font-black mt-1 flex items-center gap-0.5">Open <ChevronRight className="w-3 h-3" /></p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {serviceModal && (
                    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setServiceModal(null)}>
                      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-auto p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-3">
                          <h3 className="font-black text-lg">{serviceModal} - {pat.full_name}</h3>
                          <Button size="icon" variant="ghost" onClick={() => setServiceModal(null)}><X className="w-4 h-4" /></Button>
                        </div>

                        {serviceModal === "Admission" && (
                          <div className="space-y-3">
                            <p className="text-[12px] text-slate-500 font-bold">Admit this patient - it will drop in Admission Menu.</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs font-black">Type of Admission *</Label>
                                <Select value={admType} onValueChange={setAdmType}>
                                  <SelectTrigger className="h-10 bg-white border-2 font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    {["General Ward", "Private Ward", "Female Ward", "Male Ward", "Children Ward", "Paediatric Ward", "ICU", "HDU", "Emergency", "Isolation", "Maternity Ward", "Surgical Ward"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Bed No / Ward Bed</Label>
                                <Input value={admBed} onChange={(e) => setAdmBed(e.target.value)} placeholder="e.g. Bed 12, Ward B" className="h-10 bg-slate-50 font-bold" />
                              </div>
                              <div>
                                <Label className="text-xs font-black">Oxygen Needed?</Label>
                                <Select value={admOxygen} onValueChange={setAdmOxygen}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="No">No</SelectItem>
                                    <SelectItem value="Yes - Nasal Cannula">Yes - Nasal Cannula</SelectItem>
                                    <SelectItem value="Yes - Face Mask">Yes - Face Mask</SelectItem>
                                    <SelectItem value="Yes - Ventilator">Yes - Ventilator</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Reason for Admission</Label>
                                <Input value={admReason} onChange={(e) => setAdmReason(e.target.value)} placeholder="e.g. Severe malaria, needs observation" className="h-10 bg-slate-50 font-bold" />
                              </div>
                            </div>
                            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-[12px] font-bold text-red-800">Patient: {pat.full_name} - {patMRN} - Diagnosis: {currentDiagText() || "-"} - Vitals BP: {vitalsForm.bp || "-"} - SpO2: {vitalsForm.spo2 || "-"}</div>
                            <Button disabled={serviceSaving} onClick={saveAdmission} className="w-full bg-red-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Admitting..." : "Admit Patient to Admission Menu"}</Button>
                            <Button variant="outline" onClick={() => window.location.href = "/hospital-admissions"} className="w-full rounded-xl font-black">View Admission Menu</Button>
                          </div>
                        )}

                        {serviceModal === "Oxygen" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs font-black">Oxygen Mode</Label>
                                <Select value={oxygenMode} onValueChange={setOxygenMode}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["Nasal Cannula", "Face Mask", "Non-Rebreather", "Ventilator"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Flow Rate</Label>
                                <Select value={oxygenFlow} onValueChange={setOxygenFlow}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["1 L/min", "2 L/min", "3 L/min", "5 L/min", "10 L/min", "15 L/min"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Notes: SpO2 before, duration... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("Oxygen Therapy", `${oxygenMode} | ${oxygenFlow} | ${serviceNote}`, "hospital_oxygen_orders", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, mode: oxygenMode, flow_rate: oxygenFlow, notes: serviceNote, status: "active" })} className="w-full bg-sky-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Start Oxygen"}</Button>
                            <Button variant="outline" onClick={() => window.location.href = "/hospital-admissions"} className="w-full rounded-xl font-black">View Oxygen / Admission Menu</Button>
                          </div>
                        )}

                        {serviceModal === "IV Fluids" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Label className="text-xs font-black">Fluid</Label>
                                <Select value={ivFluid} onValueChange={setIvFluid}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["Normal Saline 0.9%", "Ringer's Lactate", "Dextrose 5%", "Dextrose Saline", "Plasma"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs font-black">Rate</Label>
                                <Select value={ivRate} onValueChange={setIvRate}>
                                  <SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger>
                                  <SelectContent>{["50 ml/hr", "100 ml/hr", "150 ml/hr", "200 ml/hr", "Bolus"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent>
                                </Select>
                              </div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Volume, notes... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("IV Fluids", `${ivFluid} | ${ivRate} | ${serviceNote}`, "hospital_iv_fluids", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, fluid: ivFluid, rate: ivRate, notes: serviceNote, status: "running" })} className="w-full bg-blue-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Start IV Fluids"}</Button>
                          </div>
                        )}

                        {serviceModal === "Immunization" && (
                          <div className="space-y-3">
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                              <p className="font-black text-[13px] text-emerald-800 flex items-center gap-2"><Syringe className="w-4 h-4" /> Immunization Workflow - {pat.full_name}</p>
                              <p className="text-[11px] text-emerald-700 font-bold mt-1">Give dose - Next dose date is auto-calculated - Patient collects next dose on that date.</p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <div><Label className="text-xs font-black">Vaccine *</Label><Select value={immVaccine} onValueChange={onVaccineChange}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{ALL_VACCINES.map((t: any) => (<SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dose No</Label><Select value={immDose} onValueChange={setImmDose}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Dose 1", "Dose 2", "Dose 3", "Booster 1", "Booster 2"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Date Given</Label><Input type="date" value={immDate} onChange={(e) => setImmDate(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Next Dose Date - When to Collect Next</Label><Input type="date" value={immNext} onChange={(e) => setImmNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                              <div><Label className="text-xs font-black">Batch No</Label><Input value={immBatch} onChange={(e) => setImmBatch(e.target.value)} placeholder="Batch" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Site</Label><Select value={immSite} onValueChange={setImmSite}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Left Deltoid", "Right Deltoid", "Left Thigh", "Right Thigh", "Left Arm", "Right Arm"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Button disabled={serviceSaving} onClick={saveImmunization} className="w-full bg-emerald-600 text-white font-black rounded-xl h-11"><Syringe className="w-4 h-4 mr-1" />{serviceSaving ? "Saving..." : "Record Dose Given"}</Button>
                            <div className="rounded-xl border overflow-hidden">
                              <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Immunization History - Complete Table ({immList.length})</p>
                              {immList.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No immunization yet for this patient.</p> : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-[11px]">
                                    <thead className="bg-slate-50"><tr><th className="text-left p-2">Vaccine</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Date Given</th><th className="text-left p-2">Next Dose / Collect On</th><th className="text-left p-2">Status</th><th className="text-left p-2">Batch / Site</th></tr></thead>
                                    <tbody>
                                      {immList.map((r: any, i: number) => {
                                        const nxt = r.next_dose_date || r.next_due_date || "";
                                        const overdue = nxt && new Date(nxt) < new Date();
                                        const dueSoon = nxt && !overdue && new Date(nxt).getTime() - Date.now() < 7 * 24 * 3600 * 1000;
                                        return (<tr key={r.id || i} className="border-t"><td className="p-2 font-bold">{r.vaccine_name || r.vaccine}</td><td className="p-2">{r.dose_number || r.dose}</td><td className="p-2">{r.date_given ? new Date(r.date_given).toLocaleDateString() : "-"}</td><td className="p-2 font-black text-amber-700">{nxt ? new Date(nxt).toLocaleDateString() : "-"}</td><td className="p-2">{overdue ? <Badge className="bg-red-600 text-white text-[10px]">OVERDUE</Badge> : dueSoon ? <Badge className="bg-amber-500 text-white text-[10px]">DUE SOON</Badge> : <Badge className="bg-emerald-600 text-white text-[10px]">GIVEN - NEXT DUE</Badge>}</td><td className="p-2">{r.batch_number || "-"} / {r.site || "-"}</td></tr>);
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {serviceModal === "Antenatal" && (
                          <div className="space-y-3">
                            <div className="bg-pink-50 border border-pink-200 rounded-xl p-3">
                              <p className="font-black text-[13px] text-pink-800 flex items-center gap-2"><Baby className="w-4 h-4" /> Antenatal Workflow - {pat.full_name}</p>
                              <p className="text-[11px] text-pink-700 font-bold mt-1">Full ANC table below. Next visit is auto-set.</p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                              <div><Label className="text-xs font-black">Visit Date</Label><Input type="date" value={ancDate} onChange={(e) => setAncDate(e.target.value)} className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Gestational Age</Label><Input value={ancGA} onChange={(e) => setAncGA(e.target.value)} placeholder="e.g. 28 weeks" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">BP (from Nursing Vitals)</Label><Input value={ancBP} onChange={(e) => setAncBP(e.target.value)} placeholder="120/80" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Weight kg</Label><Input value={ancWeight} onChange={(e) => setAncWeight(e.target.value)} placeholder="kg" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Hb</Label><Input value={ancHb} onChange={(e) => setAncHb(e.target.value)} placeholder="e.g. 11.2" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Urine</Label><Select value={ancUrine} onValueChange={setAncUrine}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Nil", "Protein +", "Protein ++", "Glucose +", "Blood +"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Fetal Heart Rate</Label><Input value={ancFHR} onChange={(e) => setAncFHR(e.target.value)} placeholder="e.g. 140 bpm" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Next Visit Date</Label><Input type="date" value={ancNext} onChange={(e) => setAncNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                            </div>
                            <div>
                              <Label className="text-xs font-black flex justify-between">Antenatal Notes - Click here, then Voice Fill <button type="button" onClick={toggleVoice} className="bg-violet-600 text-white text-[10px] font-black px-2 py-1 rounded-full">{listening ? "Listening..." : "Voice Fill This Box"}</button></Label>
                              <Textarea value={serviceNote} onFocus={() => setVoiceField("ancNotes")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Type or dictate here... e.g. Patient is 28 weeks, BP normal, baby moving well, advised on diet, next visit..." className="min-h-[180px] text-[13px] mt-2 bg-white border-2 border-pink-200 rounded-2xl p-3 leading-relaxed" />
                              <p className="text-[11px] text-slate-400 mt-1">Big box - you can see everything you write clearly.</p>
                            </div>
                            <Button disabled={serviceSaving} onClick={saveAntenatal} className="w-full bg-pink-600 text-white font-black rounded-xl h-11"><Baby className="w-4 h-4 mr-1" />{serviceSaving ? "Saving..." : "Save ANC Visit"}</Button>
                            <div className="rounded-xl border overflow-hidden">
                              <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Antenatal Visits - Complete Table ({ancList.length})</p>
                              {ancList.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No ANC visit yet.</p> : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-[11px]">
                                    <thead className="bg-slate-50"><tr><th className="text-left p-2">Visit Date</th><th className="text-left p-2">GA</th><th className="text-left p-2">BP</th><th className="text-left p-2">Weight</th><th className="text-left p-2">Hb</th><th className="text-left p-2">Urine</th><th className="text-left p-2">FHR</th><th className="text-left p-2">Next Visit</th></tr></thead>
                                    <tbody>
                                      {ancList.map((r: any, i: number) => (<tr key={r.id || i} className="border-t"><td className="p-2 font-bold">{r.visit_date ? new Date(r.visit_date).toLocaleDateString() : "-"}</td><td className="p-2">{r.gestational_age || "-"}</td><td className="p-2">{r.bp || r.blood_pressure || "-"}</td><td className="p-2">{r.weight_kg || r.weight || "-"}</td><td className="p-2">{r.hb || r.haemoglobin || "-"}</td><td className="p-2">{r.urine || "-"}</td><td className="p-2">{r.fetal_heart_rate || r.fetal_heart || "-"}</td><td className="p-2 font-black text-amber-700">{r.next_visit_date || r.next_appointment ? new Date(r.next_visit_date || r.next_appointment).toLocaleDateString() : "-"}</td></tr>))}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {serviceModal === "Nebulization" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Nebuliser Drug</Label><Select value={nebDrug} onValueChange={setNebDrug}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Salbutamol", "Budesonide", "Salbutamol + Ipratropium", "Normal Saline"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dose</Label><Select value={nebDose} onValueChange={setNebDose}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["2.5mg", "5mg", "0.5mg", "1mg"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Duration, response, SpO2 after... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("Nebulization", `${nebDrug} ${nebDose} | ${serviceNote}`, "hospital_nebulization_orders", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, drug: nebDrug, dose: nebDose, notes: serviceNote, status: "given" })} className="w-full bg-cyan-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Give Nebulization"}</Button>
                          </div>
                        )}

                        {serviceModal === "Wound Dressing" && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div><Label className="text-xs font-black">Wound Site</Label><Input value={woundSite} onChange={(e) => setWoundSite(e.target.value)} placeholder="e.g. Left leg" className="h-10 bg-slate-50 font-bold" /></div>
                              <div><Label className="text-xs font-black">Wound Type</Label><Select value={woundType} onValueChange={setWoundType}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Clean Wound", "Infected Wound", "Surgical Wound", "Burn", "Ulcer", "Laceration"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Dressing Type</Label><Select value={woundDressing} onValueChange={setWoundDressing}><SelectTrigger className="h-10 bg-white font-bold"><SelectValue /></SelectTrigger><SelectContent>{["Gauze Dressing", "Hydrocolloid", "Foam Dressing", "Honey Dressing", "Silver Dressing"].map((t) => (<SelectItem key={t} value={t}>{t}</SelectItem>))}</SelectContent></Select></div>
                              <div><Label className="text-xs font-black">Next Dressing Date</Label><Input type="date" value={woundNext} onChange={(e) => setWoundNext(e.target.value)} className="h-10 bg-amber-50 border-amber-300 font-black" /></div>
                            </div>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Cleaning, condition, notes... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[100px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService("Wound Dressing", `${woundSite} | ${woundType} | ${woundDressing} | Next: ${woundNext} | ${serviceNote}`, "hospital_wound_dressing", { hospital_id: hospitalId, hospital_patient_id: selected.patient?.id, encounter_id: selected.id, wound_site: woundSite, wound_type: woundType, dressing_type: woundDressing, next_dressing_date: woundNext || null, notes: serviceNote, status: "done" })} className="w-full bg-amber-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : "Save Wound Dressing"}</Button>
                          </div>
                        )}

                        {serviceModal && !["Admission", "Oxygen", "IV Fluids", "Immunization", "Antenatal", "Nebulization", "Wound Dressing"].includes(serviceModal) && (
                          <div className="space-y-3">
                            <p className="text-[12px] font-bold text-slate-600">Order <b>{serviceModal}</b> for {pat.full_name} - it will show in Review + Sent.</p>
                            <Textarea value={serviceNote} onFocus={() => setVoiceField("serviceNote")} onChange={(e) => setServiceNote(e.target.value)} placeholder="Details: e.g. duration, notes, instructions... - click here then Voice Fill" className="bg-slate-50 font-bold min-h-[120px]" />
                            <Button disabled={serviceSaving} onClick={() => saveGenericService(serviceModal, serviceNote || genericServiceName)} className="w-full bg-violet-600 text-white font-black rounded-xl h-11">{serviceSaving ? "Saving..." : `Order ${serviceModal}`}</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="m-4 rounded-3xl border-2 border-violet-300 shadow-lg overflow-hidden">
                    <div className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 p-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-white"><HeartPulse className="w-6 h-6" /><div><p className="font-black text-base leading-none">PATIENT VITALS - FROM NURSING STATION ONLY</p><p className="text-[11px] font-bold opacity-90">{pat.full_name} - {patMRN} - {patHmo} - {vitalsFromNursing ? `Taken by Nurse - ${vitalsAt}` : "No vitals from Nursing yet - send patient to Nurse"}</p></div></div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={toggleVoice} className={`${listening ? "bg-red-600 animate-pulse text-white" : "bg-white text-violet-700"} font-black rounded-xl h-9 px-4`}><Mic className="w-4 h-4 mr-1" />{listening ? "Listening... Stop" : "Voice Fill"}</Button>
                        <Button size="sm" onClick={runAiSuggest} disabled={aiLoading} className="bg-slate-900 text-white font-black rounded-xl h-9 px-4"><Sparkles className="w-4 h-4 mr-1" />AI Assist</Button>
                      </div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-violet-50 via-pink-50 to-amber-50">
                      {!vitalsFromNursing ? <p className="text-[12px] font-bold text-amber-700 bg-amber-100 rounded-xl p-3">No vitals from Nursing Station yet for this visit. Doctor cannot type vitals - Nurse must take them.</p> : (
                        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
                          {[{ k: "bp", label: "BP", color: "bg-red-100 border-red-300 text-red-800", ph: "120/80" }, { k: "temp", label: "Temp C", color: "bg-orange-100 border-orange-300 text-orange-800", ph: "37.0" }, { k: "pulse", label: "Pulse", color: "bg-pink-100 border-pink-300 text-pink-800", ph: "72" }, { k: "spo2", label: "SpO2 %", color: "bg-sky-100 border-sky-300 text-sky-800", ph: "98" }, { k: "weight", label: "Weight kg", color: "bg-emerald-100 border-emerald-300 text-emerald-800", ph: "70" }, { k: "height", label: "Height cm", color: "bg-teal-100 border-teal-300 text-teal-800", ph: "170" }, { k: "resp", label: "Resp Rate", color: "bg-indigo-100 border-indigo-300 text-indigo-800", ph: "16" }].map((f: any) => (
                            <div key={f.k} className={`rounded-2xl border-2 ${f.color} p-3`}><Label className="font-black text-[11px]">{f.label}</Label><Input value={(vitalsForm as any)[f.k]} readOnly disabled placeholder={f.ph} className="h-10 mt-1 bg-white font-black text-center rounded-xl opacity-100" /></div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {(sentRxList.length > 0 || sentDiagList.length > 0) && (
                    <div className="mx-4 mb-4 p-3 rounded-2xl border-2 border-amber-300 bg-amber-50">
                      <p className="font-black text-[13px] text-amber-900 flex items-center gap-2"><Send className="w-4 h-4" /> SENT - Saved as SENT until consultation finished ({sentRxList.length + sentDiagList.length}) {consultationFinished && <Badge className="bg-emerald-600 text-white"><Lock className="w-3 h-3 mr-1" /> FINISHED</Badge>}</p>
                      <div className="mt-2 space-y-1.5">
                        {sentRxList.map((r: any) => (<div key={r.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{r.medication}</b> - {r.dosage} {r.frequency} - Dx: {r.diagnosis || currentDiagText() || "-"}</span><Badge className="bg-amber-500 text-white font-black">{(r.status || "SENT").toUpperCase()}</Badge></div>))}
                        {sentDiagList.map((d: any) => (<div key={d.id} className="bg-white rounded-lg border p-2 flex justify-between text-[12px]"><span><b>{(d.tests || []).join(", ") || d.test_name || d.scan_type || d.order_kind}</b> - {d.order_kind} - Dx: {d.diagnosis || currentDiagText() || "-"}</span><Badge className="bg-sky-600 text-white font-black">{(d.status || "SENT").toUpperCase()}</Badge></div>))}
                      </div>
                    </div>
                  )}

                  {selected.is_online_booking && (
                    <div className="p-4 bg-green-50 border-b border-green-200 flex flex-wrap justify-between gap-2 items-center">
                      <div><p className="font-black text-[13px] text-green-800 flex items-center gap-2"><Video className="w-4 h-4" /> {selected.is_online_consult ? "ONLINE / VIRTUAL CONSULTATION" : "HOSPITAL VISIT (Booked Online)"} - PAID - {selected.patient?.full_name}</p><p className="text-[11px] text-green-700 mt-1">Payment Ref: {selected.payment_ref || selected.online_booking?.payment_ref || "-"} - Amount Paid: N{Number(selected.amount_paid || selected.online_booking?.amount_paid || 0).toLocaleString()} - Date: {selected.appointment_date ? new Date(selected.appointment_date).toLocaleDateString() : ""} {selected.appointment_time || ""}</p></div>
                      <div className="flex gap-1.5"><Button size="sm" className="rounded-full bg-green-600 text-white h-8 text-[11px] font-black"><PhoneCall className="w-3.5 h-3.5 mr-1" /> Call Patient</Button><Button size="sm" className="rounded-full bg-[#0056D2] text-white h-8 text-[11px] font-black"><Video className="w-3.5 h-3.5 mr-1" /> Start Video</Button></div>
                    </div>
                  )}

                  {(prevDiagnoses.length > 0 || prevOrders.length > 0) && (
                    <div className="p-4 bg-blue-50 border-b border-blue-100 space-y-3">
                      {prevDiagnoses.length > 0 && (<div className="bg-white rounded-xl border border-blue-200 p-3"><p className="text-[11px] font-black text-blue-800">Previous Diagnosis:</p><div className="flex flex-wrap gap-1.5 mt-1.5">{prevDiagnoses.map((d: any, i: number) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px]">{d.icd10_code} {d.diagnosis_name || d.description} - {new Date(d.created_at).toLocaleDateString()}</Badge>))}</div></div>)}
                      {prevOrders.length > 0 && (
                        <div className="bg-white rounded-xl border p-3 space-y-2">
                          <p className="text-[11px] font-black">Previous Tests + Results:</p>
                          {prevOrders.map((o: any, i: number) => {
                            const isReady = ["completed", "result_ready", "ready", "result_published", "published", "verified"].includes(String(o.status || "").toLowerCase());
                            return (
                              <div key={o.id || i} className={`rounded-lg border p-2.5 text-[12px] ${isReady ? "border-green-300 bg-green-50" : "border-slate-200 bg-slate-50"}`}>
                                <div className="flex justify-between gap-2"><p className="font-bold">{(o.tests || []).join(", ") || o.test_name || o.scan_type || o.order_kind} <span className="font-normal text-slate-500">- {o.order_kind} - {o.status}</span></p>{isReady ? <span className="bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full shrink-0">RESULT READY</span> : <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded-full shrink-0">Awaiting Result</span>}</div>
                                {o.result_notes ? <LabResultClean result_notes={o.result_notes} /> : <p className="text-[11px] text-slate-500 mt-1">No result yet - lab / radiology has not published back.</p>}
                                {o.image_url && <a href={o.image_url} target="_blank" rel="noreferrer" className="text-[11px] text-[#0056D2] font-bold underline">View Scan Image</a>}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {prevNotes.length > 0 && (<div className="bg-white rounded-xl border p-3"><p className="text-[11px] font-black">Previous Note:</p><p className="text-[11px] text-slate-600 mt-1 whitespace-pre-wrap">{prevNotes[0].assessment || prevNotes[0].diagnosis || ""}</p>{prevNotes[0].plan && <p className="text-[11px] mt-1"><b>Plan:</b> {prevNotes[0].plan}</p>}</div>)}
                    </div>
                  )}

                  <div className="p-4 space-y-2 border-b bg-blue-50/30 border-blue-100">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Diagnosis - WHO ICD-10 {icdLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={icdSearch} onFocus={() => setVoiceField("icd")} onChange={(e) => searchICD(e.target.value)} placeholder="Search WHO ICD-10 - e.g. Typhoid A01.0, Malaria B54 - click here then Voice Fill" className="pl-10 h-10 text-sm rounded-xl bg-white border-blue-200 border-2 shadow-sm" /></div>
                    {icdResults.length > 0 && (
                      <div className="border-2 border-blue-200 rounded-xl max-h-[240px] overflow-auto bg-white shadow-xl text-sm">
                        <div className="p-2 bg-blue-50 text-[11px] font-black text-[#0056D2] border-b sticky top-0">{icdResults.length} WHO results</div>
                        {icdResults.map((icd: any) => (<div key={icd.code} className="p-3 hover:bg-blue-50 flex justify-between border-b cursor-pointer group" onClick={() => { if (!diagnoses.find((d) => d.code === icd.code)) setDiagnoses([...diagnoses, icd]); setIcdSearch(""); setIcdResults([]); }}><span className="font-medium"><b className="text-[#0056D2]">{icd.code}</b> {icd.description}</span><Plus className="w-4 h-4 text-blue-600" /></div>))}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {diagnoses.map((d, i) => (<Badge key={i} className="bg-[#0056D2] text-white text-[11px] gap-1.5 pr-1 py-1 px-2.5 rounded-full">{d.code} {d.description} <Button size="icon" variant="ghost" className="h-4 w-4 rounded-full hover:bg-white/20" onClick={() => setDiagnoses(diagnoses.filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></Button></Badge>))}
                      {diagnoses.length === 0 && <span className="text-[11px] text-slate-500 italic py-1">Type to search WHO ICD-10</span>}
                    </div>
                  </div>

                  <div className="p-4 space-y-4">
                    <div className="grid md:grid-cols-12 gap-3">
                      <div className="md:col-span-7"><Label className="text-[10px] font-bold uppercase text-slate-600">Chief Complaint * - Click here then Voice Fill</Label><Textarea value={chiefComplaint} onFocus={() => setVoiceField("chiefComplaint")} onChange={(e) => setChiefComplaint(e.target.value)} placeholder="e.g. Fever, headache... - click here then press Voice Fill in vitals box" className="min-h-[80px] text-[12px] mt-1 bg-slate-50 border-slate-200 rounded-xl" /></div>
                      <div className="md:col-span-5 grid grid-cols-2 gap-3">
                        <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Duration</Label><Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 3 days" className="h-9 text-xs rounded-lg bg-slate-50" /><Label className="text-[10px] font-bold uppercase text-slate-600">Onset</Label><Select value={onset} onValueChange={setOnset}><SelectTrigger className="h-8 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Acute">Acute</SelectItem><SelectItem value="Chronic">Chronic</SelectItem><SelectItem value="Recurrent">Recurrent</SelectItem><SelectItem value="Sudden">Sudden</SelectItem></SelectContent></Select></div>
                        <div className="space-y-2"><Label className="text-[10px] font-bold uppercase text-slate-600">Severity</Label><Select value={severity} onValueChange={setSeverity}><SelectTrigger className="h-9 text-xs rounded-lg bg-slate-50"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Mild">Mild</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Severe">Severe</SelectItem><SelectItem value="Critical">Critical</SelectItem></SelectContent></Select><Label className="text-[10px] font-bold uppercase text-slate-600">Symptoms</Label><div className="flex flex-wrap gap-1">{["Fever", "Cough", "Vomiting", "Diarrhea", "Chest pain", "Headache", "Fatigue", "Dizziness"].map((s) => (<Badge key={s} variant="outline" onClick={() => toggleSymptom(s)} className={`text-[9px] cursor-pointer px-2 py-0.5 rounded-full ${symptoms.includes(s) ? "bg-blue-600 text-white border-blue-600" : "hover:bg-slate-100"}`}>{s} {symptoms.includes(s) ? "Yes" : "+"}</Badge>))}</div></div>
                      </div>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      <div className="rounded-xl border p-3 bg-slate-50/50"><Label className="text-[10px] font-black uppercase">History and Symptoms - Click then Voice Fill</Label><Textarea value={historyText} onFocus={() => setVoiceField("history")} onChange={(e) => setHistoryText(e.target.value)} placeholder="HPI, PMH, Allergies... - click then Voice Fill" className="min-h-[110px] text-[11px] mt-2 bg-white rounded-lg" /></div>
                      <div className="rounded-xl border p-3 bg-white"><Label className="text-[10px] font-black uppercase">Physical Examination - Click then Voice Fill</Label><Textarea value={examText} onFocus={() => setVoiceField("exam")} onChange={(e) => setExamText(e.target.value)} placeholder="O/E: Chest clear... - click then Voice Fill" className="min-h-[110px] text-[11px] mt-2 bg-slate-50 rounded-lg" /><div className="grid grid-cols-3 gap-1 mt-2"><Input placeholder="BP" className="h-7 text-[10px]" readOnly value={vitalsForm.bp || ""} /><Input placeholder="Temp" className="h-7 text-[10px]" readOnly value={vitalsForm.temp || ""} /><Input placeholder="Pulse" className="h-7 text-[10px]" readOnly value={vitalsForm.pulse || ""} /></div></div>
                      <div className="rounded-xl border border-blue-100 p-3 bg-blue-50"><Label className="text-[10px] font-black uppercase">Additional Diagnosis / Plan - Click then Voice Fill</Label><Textarea value={addDiagText} onFocus={() => setVoiceField("addDiag")} onChange={(e) => setAddDiagText(e.target.value)} placeholder="Additional impression..." className="min-h-[60px] text-[11px] mt-2 bg-white rounded-lg" /><Textarea value={planText} onFocus={() => setVoiceField("plan")} onChange={(e) => setPlanText(e.target.value)} placeholder="Plan..." className="min-h-[50px] text-[11px] mt-2 bg-white rounded-lg" /><Textarea value={followupText} onFocus={() => setVoiceField("followup")} onChange={(e) => setFollowupText(e.target.value)} placeholder="Follow-up..." className="min-h-[40px] text-[11px] mt-2 bg-white rounded-lg" /></div>
                    </div>
                  </div>

                  <div className="p-4 border-t bg-white space-y-3">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <Label className="text-[11px] font-black flex items-center gap-2"><Pill className="w-4 h-4 text-[#0056D2]" /> Prescriptions - {aiRxEnabled ? "AI Prescription" : "Manual Prescription"}</Label>
                      <div className="flex items-center gap-2"><span className="text-[11px] font-bold">Manual</span><button onClick={() => { setAiRxEnabled(!aiRxEnabled); if (aiRxEnabled) { setAiSuggestions([]); } }} className={`px-3 py-1 rounded-full text-[11px] font-black ${aiRxEnabled ? "bg-violet-600 text-white" : "bg-slate-200 text-slate-600"}`}>{aiRxEnabled ? "AI ON" : "AI OFF"}</button><span className="text-[11px] font-bold">AI</span>{aiRxEnabled && <Button size="sm" className="rounded-full h-8 text-[11px] bg-violet-600" disabled={aiRxLoading} onClick={runAiPrescription}>{aiRxLoading ? "Thinking..." : "Suggest with AI"}</Button>}</div>
                    </div>
                    {!aiRxEnabled && (
                      <>
                        <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={drugSearch} onChange={(e) => searchDrugs(e.target.value)} placeholder={`Search drug - ${getTariff().displayType} tariff`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50 border-slate-200" /></div>
                        {drugResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{drugResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => addPrescriptionRow(d)}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                      </>
                    )}
                    {aiRxEnabled && aiSuggestions.length > 0 && (
                      <div className="rounded-xl border border-violet-200 overflow-hidden">
                        <div className="flex justify-between items-center bg-violet-50 px-3 py-2"><p className="text-[11px] font-black text-violet-800">{aiSuggestions.length} suggestion(s) - tap Add</p><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={addAllAi}>Add All</Button></div>
                        {aiWarning && <p className="px-3 py-1.5 text-[11px] text-amber-700 bg-amber-50">{aiWarning}</p>}
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px]">
                            <thead className="bg-slate-50"><tr><th className="text-left p-2">Drug</th><th className="text-left p-2">Dose</th><th className="text-left p-2">Freq</th><th className="text-left p-2">Days</th><th className="text-left p-2">Total</th><th className="text-left p-2">Type</th><th className="text-left p-2"></th></tr></thead>
                            <tbody>{aiSuggestions.map((s, i) => (<tr key={i} className="border-t"><td className="p-2 font-bold">{s.drug}<p className="font-normal text-slate-500 text-[10px]">{s.reason}</p></td><td className="p-2">{s.dose}</td><td className="p-2">{s.freq}</td><td className="p-2">{s.days}</td><td className="p-2">{s.total}</td><td className="p-2">{s.route}</td><td className="p-2"><Button size="sm" className="h-7 text-[11px] bg-violet-600" onClick={() => addAiDrug(s)}>Add</Button></td></tr>))}</tbody>
                          </table>
                        </div>
                      </div>
                    )}
                    <div className="rounded-xl border overflow-hidden">
                      <p className="bg-slate-50 px-3 py-2 text-[11px] font-black">Selected Prescriptions ({prescriptionRows.length}) - Syrups / Suspensions = Total 1</p>
                      {prescriptionRows.length === 0 ? <p className="p-3 text-[12px] text-slate-500">No drugs selected yet.</p> : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-[11px]">
                            <thead className="bg-slate-50"><tr><th className="text-left p-2">Drug Code</th><th className="text-left p-2">Drug Description</th><th className="text-left p-2">Type</th><th className="text-left p-2">Qty Once</th><th className="text-left p-2">Time Freq</th><th className="text-left p-2">Freq Period</th><th className="text-left p-2">Presc Period (days)</th><th className="text-left p-2">Total Qty</th><th className="text-left p-2"></th></tr></thead>
                            <tbody>
                              {prescriptionRows.map((row) => (
                                <tr key={row.id} className="border-t align-top">
                                  <td className="p-1.5 font-mono">{row.drug_code}</td>
                                  <td className="p-1.5 font-bold min-w-[140px]">{row.drug_description}</td>
                                  <td className="p-1.5"><RouteSelectOrCustom value={row.route} onChange={(v) => updateRow(row.id, "route", v)} /></td>
                                  <td className="p-1.5"><select value={row.qty_once} onChange={(e) => updateRow(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]"><option value="">Qty</option>{QTY_ONCE_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select><Input value={row.qty_once} onChange={(e) => updateRow(row.id, "qty_once", e.target.value)} className="h-8 w-[70px] mt-1 text-[11px]" placeholder="Type qty" /></td>
                                  <td className="p-1.5"><select value={row.time_freq} onChange={(e) => updateRow(row.id, "time_freq", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{TIME_FREQ_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                                  <td className="p-1.5"><select value={row.freq_period} onChange={(e) => updateRow(row.id, "freq_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{FREQ_PERIOD_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                                  <td className="p-1.5"><select value={row.presc_period} onChange={(e) => updateRow(row.id, "presc_period", e.target.value)} className="h-8 w-[70px] border rounded-md bg-white px-1 text-[11px]">{PRESC_PERIOD_OPTIONS.map((o) => (<option key={o} value={o}>{o}</option>))}</select></td>
                                  <td className="p-1.5"><Input value={row.total_qty} onChange={(e) => updateRow(row.id, "total_qty", e.target.value)} className="h-8 w-[70px] font-black text-[11px]" /><span className="text-[10px] text-slate-400">{isSyrupLike(row.drug_description, row.route) ? "Syrup = 1" : ""}</span></td>
                                  <td className="p-1.5"><Button size="icon" variant="ghost" className="h-7 w-7 text-red-500" onClick={() => setPrescriptionRows(prescriptionRows.filter((r) => r.id !== row.id))}><Trash2 className="w-3.5 h-3.5" /></Button></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2"><Button className="flex-1 rounded-full bg-[#0056D2] h-10 text-xs font-black text-white" disabled={savingRx || !prescriptionRows.length} onClick={sendPrescriptionsToPharmacy}>{savingRx ? "Sending..." : `Send ${prescriptionRows.length} Drug(s) to Pharmacy`}</Button></div>
                    {rxSent && <p className="text-[11px] text-green-700 font-bold">Sent to Pharmacy - saved as SENT until consultation finished</p>}
                  </div>

                  <div className="p-4 border-t bg-white space-y-3">
                    <Label className="text-[11px] font-black flex items-center gap-2"><FlaskConical className="w-4 h-4 text-[#0056D2]" /> Lab Tests - {getTariff().displayType}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={labSearch} onChange={(e) => searchLabs(e.target.value)} placeholder="Search lab test..." className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {labResults.length > 0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow text-sm">{labResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!labs.find((x: any) => x.name === d.name)) setLabs([...labs, d]); setLabSearch(""); setLabResults([]); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    <div className="flex flex-wrap gap-2">{labs.map((l: any, i: number) => (<Badge key={i} className="bg-blue-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setLabs(labs.filter((_, idx) => idx !== i))} /></Badge>))}</div>
                    {labs.length > 0 && <Button size="sm" className="rounded-full bg-blue-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "lab"} onClick={() => sendLabsNow("lab")}>{sendingDiag === "lab" ? "Sending..." : `Send ${labs.length} Lab Test(s)`}</Button>}
                  </div>

                  <div className="p-4 border-t bg-white space-y-3">
                    <Label className="text-[11px] font-black flex items-center gap-2"><Scan className="w-4 h-4 text-[#0056D2]" /> Scans / Radiology - {getTariff().displayType}</Label>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={scanSearch} onChange={(e) => searchScans(e.target.value)} placeholder="Search scan..." className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {scanResults.length > 0 && <div className="border rounded-xl max-h-[180px] overflow-auto bg-white shadow text-sm">{scanResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!scans.find((x: any) => x.name === d.name)) setScans([...scans, d]); setScanSearch(""); setScanResults([]); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    <div className="flex flex-wrap gap-2">{scans.map((l: any, i: number) => (<Badge key={i} className="bg-teal-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setScans(scans.filter((_, idx) => idx !== i))} /></Badge>))}</div>
                    {scans.length > 0 && <Button size="sm" className="rounded-full bg-teal-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "radiology"} onClick={() => sendLabsNow("radiology")}>{sendingDiag === "radiology" ? "Sending..." : `Send ${scans.length} Scan(s)`}</Button>}
                  </div>

                  <div className="p-4 border-t bg-white space-y-3">
                    <Label className="text-[11px] font-black flex items-center gap-2"><ClipboardList className="w-4 h-4 text-[#0056D2]" /> Procedures - {getTariff().displayType} Tariff</Label>
                    <p className="text-[11px] text-slate-500">Search and add a procedure for this patient.</p>
                    <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={procedureSearch} onChange={(e) => searchProcedures(e.target.value)} placeholder={`Search procedure - ${getTariff().displayType} e.g. Wound dressing...`} className="pl-10 h-10 text-sm rounded-xl bg-slate-50" /></div>
                    {procedureResults.length > 0 && <div className="border rounded-xl max-h-[220px] overflow-auto bg-white shadow text-sm">{procedureResults.map((d: any, i: number) => (<div key={i} className="p-2.5 hover:bg-blue-50 flex justify-between border-b cursor-pointer" onClick={() => { if (!procedures.find((x: any) => x.name === d.name)) setProcedures([...procedures, d]); setProcedureSearch(""); setProcedureResults([]); toast.success(`${d.name} added`); }}><span><b>{d.name}</b> <span className="text-[10px] text-slate-400">{d.code} - {d.source}</span></span><Plus className="w-4 h-4 text-blue-600" /></div>))}</div>}
                    {procedureResults.length === 0 && procedureSearch.trim().length > 1 && <p className="text-[11px] text-slate-400">No procedure found for "{procedureSearch}" - try shorter word.</p>}
                    <div className="flex flex-wrap gap-2">{procedures.map((l: any, i: number) => (<Badge key={i} className="bg-violet-600 text-white gap-1">{l.name} <X className="w-3 h-3 cursor-pointer" onClick={() => setProcedures(procedures.filter((_, idx) => idx !== i))} /></Badge>))}{procedures.length === 0 && <span className="text-[11px] text-slate-400 italic">No procedure selected yet.</span>}</div>
                    {procedures.length > 0 && <Button size="sm" className="rounded-full bg-violet-600 h-9 text-xs font-black text-white" disabled={sendingDiag === "procedure"} onClick={sendProceduresNow}>{sendingDiag === "procedure" ? "Sending..." : `Send ${procedures.length} Procedure(s)`}</Button>}
                  </div>

                  <div className="p-4 border-t bg-white space-y-2">
                    <Label className="text-[11px] font-black">Clinical Notes - Click here then Voice Fill</Label>
                    <Textarea value={note} onFocus={() => setVoiceField("note")} onChange={(e) => setNote(e.target.value)} placeholder="Click here, then press Voice Fill in the vitals box to dictate..." className="min-h-[80px] text-[12px] bg-slate-50 rounded-xl" />
                  </div>

                  <div className="p-4 border-t bg-gradient-to-r from-emerald-50 via-blue-50 to-violet-50 flex flex-col md:flex-row gap-2 justify-end items-center">
                    <Button className="rounded-full bg-gradient-to-r from-emerald-500 via-blue-600 to-violet-600 hover:from-emerald-600 hover:via-blue-700 hover:to-violet-700 text-white h-12 px-8 text-[15px] font-black w-full md:w-auto shadow-xl shadow-blue-500/30 border-2 border-white ring-2 ring-emerald-300" disabled={saving} onClick={finishConsultation}>{saving ? "Saving..." : "Finish Consultation"}</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {showProfile && selected && <PatientProfilePremium patient={selected.patient} onClose={() => setShowProfile(false)} />}
          </div>
        </div>
      </div>
    </HospitalPortalShell>
  );
}
