  const renderDashboard = () => (
    <div className="min-h-screen bg-[#ddd4c6] p-3 text-[#0f3d2e]">
      <header className="flex items-center justify-between rounded-[12px] bg-[#0f3d2e] px-4 py-2 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-white/10 text-[10px] font-black">D</div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-black uppercase tracking-[0.12em]">D-CORAMED</span>
            <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-white/80">Doctor</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden w-[260px] items-center gap-2 rounded-md border border-white/10 bg-white/5 px-2 py-1 md:flex">
            <Search className="h-3.5 w-3.5 text-white/70" />
            <input aria-label="Search patients, orders, claims" placeholder="Search patients, orders, claims…" className="w-full bg-transparent text-[11px] text-white placeholder:text-white/60 outline-none" />
          </div>
          <div className="flex items-center gap-2 rounded-full bg-[#1a5c4c] px-2 py-1 text-[11px] font-medium text-white/90">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f5d76e] text-[9px] font-black text-[#0f3d2e]">5</span>
            <span>{doctorName}</span>
          </div>
          <Button type="button" size="sm" variant="outline" className="rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10" onClick={() => void signOut()}>
            <LogOut className="mr-1 h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </header>

      <div className="mt-4 min-h-[calc(100vh-86px)] rounded-[12px] border border-[#0f3d2e]/10 bg-[#f3efe6] shadow-sm">
        <main className="flex-1 bg-[#f3efe6] p-4 lg:p-5">
          {loading ? (
            renderLoadingCard()
          ) : (
            <>
              {view === "queue" && !selected && (
                <>
                  <div className="rounded-[24px] border border-[#0f3d2e]/10 bg-[#f7f3ea] p-6 shadow-sm">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                      <div className="flex items-center gap-5">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#0f3d2e]/10 bg-[#e8e3db] text-[18px] font-black text-[#0f3d2e]">{doctorInitials}</div>
                        <div>
                          <h1 className="text-[28px] font-black text-[#0f3d2e]">Dr. {doctorName}</h1>
                          <p className="text-[13px] text-slate-600">Doctor · {hospitalName}</p>
                          <p className="mt-1 flex items-center gap-2 text-[12px] text-emerald-700">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            Signed in · Hospital practice
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button size="sm" className="rounded-full bg-[#f5d76e] font-bold text-[12px] text-black hover:bg-[#f3cf53]">View full profile</Button>
                        <Button size="sm" variant="outline" className="rounded-full bg-white font-bold text-[12px]">💬 Messages</Button>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100"><Stethoscope className="h-3.5 w-3.5 text-amber-700" /></div>
                        {queue.length} Patients
                      </div>
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f3d2e]"><CheckCircle2 className="h-3.5 w-3.5 text-white" /></div>
                        {queue.length} in queue
                      </div>
                      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-[12px] font-bold text-[#0f3d2e] shadow-sm">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100"><ShieldCheck className="h-3.5 w-3.5 text-amber-700" /></div>
                        DCM-001100
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_0.7fr]">
                    <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-[18px] font-black text-[#0f3d2e]">📅 Today's patient queue</CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient..." className="h-10 rounded-full bg-[#f8f8f8] pl-9" />
                        </div>

                        <div className="space-y-5 border-l-2 border-dashed border-amber-200/60 pl-4">
                          {filteredQueue.length === 0 ? (
                            <p className="py-8 text-center text-xs text-slate-400">No patients in queue - Please wait...</p>
                          ) : (
                            filteredQueue.map((item: any) => {
                              const name = item.patient?.full_name || "Patient";
                              const time = formatTime(item.created_at);
                              return (
                                <div key={item.id} className="relative">
                                  <div className="absolute -left-[24px] top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-300" />
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <Badge className="rounded-full bg-[#fde68a] px-2.5 py-0.5 text-[10px] font-bold text-black hover:bg-[#fde68a]">{time}</Badge>
                                        <span className="text-[12px] font-black text-[#0f3d2e]">{name}</span>
                                      </div>
                                      <div className="mt-1 text-[11px] text-slate-500">Consultation · Waiting</div>
                                    </div>

                                    <Button size="sm" className="h-7 shrink-0 rounded-full bg-[#0f3d2e] text-[11px] font-bold" onClick={() => void openPatient(item)} disabled={patientLoading}>Open</Button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-5">
                      <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-[16px] font-black text-[#0f3d2e]">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fde68a]">
                              <Heart className="h-4 w-4 text-[#0f3d2e]" />
                            </div>
                            Patient vitals overview
                          </CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-3">
                          <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
                            <select className="w-full bg-transparent text-[12px] font-medium text-[#0f3d2e] outline-none">
                              <option>Amaka John</option>
                              <option>ANTHONY AYANWU</option>
                            </select>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Heart size={12} /> Heart rate</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">76 bpm</p>
                            </div>
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Activity size={12} /> Blood oxygen</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">96%</p>
                            </div>
                            <div className="rounded-xl border bg-white p-3">
                              <p className="flex items-center gap-1 text-[11px] text-slate-600"><Stethoscope size={12} /> Blood pressure</p>
                              <p className="mt-2 text-[12px] font-black text-[#0f3d2e]">120/80 mmHg</p>
                            </div>
                          </div>
                          <p className="text-[11px] text-slate-500">Recorded 10/21/2026</p>
                        </CardContent>
                      </Card>

                      <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                        <CardContent className="p-4">
                          <p className="text-[11px] font-black uppercase text-[#0f3d2e]/60">Waiting Review - Published Only</p>
                          <div className="mt-2 text-[28px] font-black text-[#0f3d2e]">{reviewQueue.length}</div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </>
              )}

              {view === "consult" && selected && (
                <div className="space-y-4">
                  <Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { changeView("queue"); setSelected(null); }}>
                    <ArrowLeft size={14} className="mr-2" />
                    Back to Dashboard
                  </Button>
                  {patientLoading ? (
                    <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4 shadow-sm">
                      <div className="flex items-center gap-3">
                        <Loader2 className="h-4 w-4 animate-spin text-[#0f3d2e]" />
                        <span className="text-sm font-medium text-[#0f3d2e]">Please wait... Loading patient profile</span>
                      </div>
                    </div>
                  ) : (
                    <Card className="overflow-hidden rounded-[24px] border-2 border-teal-200 bg-white shadow-xl">
                      <CardHeader className="flex flex-row items-center justify-between border-b bg-teal-50 py-3">
                        <div className="flex items-center gap-3">
                          <Button size="icon" variant="outline" className="rounded-full bg-white" onClick={() => { setSelected(null); changeView("queue"); }}>
                            <ArrowLeft size={14} />
                          </Button>
                          <div>
                            <p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Consultation</p>
                            <h3 className="text-[18px] font-black text-[#0f3d2e]">{selectedPatient?.full_name || "Patient"}</h3>
                          </div>
                        </div>
                        <Button variant="outline" className="rounded-full bg-white">Save draft</Button>
                      </CardHeader>

                      <CardContent className="space-y-0 p-0">
                        <div className="flex flex-wrap gap-2 border-b bg-[#fdf6e3] p-3">
                          <Button size="sm" className={`h-7 rounded-full text-[11px] gap-1 ${listening ? "bg-red-600 text-white" : "bg-slate-900 text-white"}`} onClick={toggleVoice}>
                            {listening ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                            {listening ? "Listening" : "Voice notes"}
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowAdmit(true)}>Admit</Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowO2(true)}>Oxygen</Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowLab(true)}>Lab</Button>
                          <Button size="sm" variant="outline" className="h-7 rounded-full bg-white text-[11px]" onClick={() => setShowScan(true)}>Scan</Button>
                        </div>

                        <div className="space-y-5 p-4">
                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-[#f8faf8] p-4">
                            <div className="mb-3 flex items-center gap-2 text-[12px] font-black text-[#0f3d2e]"><Users className="h-4 w-4" /> Full patient profile</div>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                              <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100 p-3"><span className="block text-[10px] uppercase text-emerald-700">Full name</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.full_name, "N/A")}</span></div>
                              <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-teal-100 p-3"><span className="block text-[10px] uppercase text-teal-700">MRN</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.mrn || selectedPatient?.hospital_patient_id, "N/A")}</span></div>
                              <div className="rounded-xl border border-cyan-200 bg-gradient-to-br from-cyan-50 to-cyan-100 p-3"><span className="block text-[10px] uppercase text-cyan-700">Phone</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.phone, "N/A")}</span></div>
                              <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-violet-100 p-3"><span className="block text-[10px] uppercase text-violet-700">Gender</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.gender, "N/A")}</span></div>
                              <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100 p-3"><span className="block text-[10px] uppercase text-amber-700">DOB</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.date_of_birth, "N/A")}</span></div>
                              <div className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 to-rose-100 p-3"><span className="block text-[10px] uppercase text-rose-700">HMO</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.hmo_name || selectedPatient?.hmo, "N/A")}</span></div>
                              <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-sky-100 p-3"><span className="block text-[10px] uppercase text-sky-700">Type</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(selectedPatient?.patient_type, "N/A")}</span></div>
                              <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100 p-3"><span className="block text-[10px] uppercase text-indigo-700">Hospital</span><span className="mt-1 block font-bold text-[#0f3d2e]">{safeText(hospitalName, "N/A")}</span></div>
                            </div>
                          </div>

                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                            <Label className="mb-2 flex items-center gap-2 text-[11px] font-black text-[#0f3d2e]"><ClipboardList className="h-4 w-4" /> Diagnosis - WHO ICD-10</Label>
                            <div className="flex gap-2">
                              <Input value={icdSearch} onChange={(e) => searchICD(e.target.value)} placeholder="Search diagnosis..." className="h-9" />
                              <Button variant="outline" size="sm" onClick={() => setDiagnoses([])}>Clear</Button>
                            </div>
                            {icdLoading && <p className="mt-2 text-[11px] text-slate-500">Searching...</p>}
                            <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                              {icdResults.length === 0 ? <span className="text-[11px] text-slate-400">No diagnosis found</span> : icdResults.map((d: any) => (
                                <button key={`${d.code}-${d.description}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => { setDiagnoses((prev) => [...prev, d]); setIcdSearch(d.code); setIcdResults([]); }}>
                                  {d.code} · {d.description}
                                </button>
                              ))}
                            </div>
                            {diagnoses.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{diagnoses.map((d: any) => <Badge key={`${d.code}-${d.description}`} variant="outline" className="rounded-full bg-emerald-50 text-emerald-800">{d.code}</Badge>)}</div>}
                          </div>

                          {showAdmit && (
                            <div className="rounded-[20px] border border-blue-100 bg-blue-50/30 p-4">
                              <Label className="text-[11px] font-black">Admit Patient</Label>
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                <Select value={admitWard} onValueChange={setAdmitWard}>
                                  <SelectTrigger className="w-full"><SelectValue placeholder="Ward" /></SelectTrigger>
                                  <SelectContent>
                                    {WARDS.map((ward) => <SelectItem key={ward} value={ward}>{ward}</SelectItem>)}
                                  </SelectContent>
                                </Select>
                                <Input value={admitBed} onChange={(e) => setAdmitBed(e.target.value)} placeholder="Bed number" />
                              </div>
                              <Textarea value={admitReason} onChange={(e) => setAdmitReason(e.target.value)} placeholder="Admission reason" className="mt-3 min-h-[80px]" />
                              <div className="mt-3 flex gap-2">
                                <Button onClick={handleAdmit} disabled={saving} className="bg-[#0f3d2e]">Confirm Admission</Button>
                                <Button variant="outline" onClick={() => setShowAdmit(false)}>Cancel</Button>
                              </div>
                            </div>
                          )}

                          {showO2 && (
                            <div className="rounded-[20px] border border-sky-100 bg-sky-50/30 p-4">
                              <Label className="text-[11px] font-black">Oxygen Prescription</Label>
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                <Select value={o2Mode} onValueChange={setO2Mode}>
                                  <SelectTrigger className="w-full"><SelectValue placeholder="Mode" /></SelectTrigger>
                                  <SelectContent>{O2_MODES.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                                </Select>
                                <Input value={o2Flow} onChange={(e) => setO2Flow(e.target.value)} placeholder="Flow rate L/min" />
                              </div>
                              <div className="mt-3 grid gap-3 md:grid-cols-2">
                                <Input value={o2Duration} onChange={(e) => setO2Duration(e.target.value)} placeholder="Duration" />
                                <Input value={o2Reason} onChange={(e) => setO2Reason(e.target.value)} placeholder="Reason" />
                              </div>
                              <div className="mt-3 flex gap-2">
                                <Button onClick={handleOxygen} disabled={saving} className="bg-sky-700">Send Oxygen Order</Button>
                                <Button variant="outline" onClick={() => setShowO2(false)}>Cancel</Button>
                              </div>
                            </div>
                          )}

                          {showLab && (
                            <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-[11px] font-black">Lab Orders</Label>
                                <Button variant="outline" size="sm" onClick={() => setShowLab(false)}>Close</Button>
                              </div>
                              <div className="mt-3 flex gap-2"><Input value={labSearch} onChange={(e) => searchLabs(e.target.value)} placeholder="Search lab test..." className="h-9" /></div>
                              <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                                {labResults.length === 0 ? <span className="text-[11px] text-slate-400">No lab tests found</span> : labResults.map((item: any) => <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addLab(item)}>{item.name}</button>)}
                              </div>
                              {labs.length > 0 && <div className="mt-3 space-y-2">{labs.map((lab) => <div key={lab.id} className="flex justify-between border rounded-lg p-2 text-[11px]"><span>{lab.name}</span><span className="font-bold">₦{lab.price}</span></div>)}</div>}
                              <div className="mt-3 flex gap-2">
                                <Button onClick={sendLabsBulk} disabled={savingLab || !labs.length} className="bg-[#0f3d2e]">Send labs</Button>
                              </div>
                            </div>
                          )}

                          {showScan && (
                            <div className="rounded-[20px] border border-indigo-100 bg-white p-4">
                              <div className="flex items-center justify-between">
                                <Label className="text-[11px] font-black">Radiology / Scan Orders</Label>
                                <Button variant="outline" size="sm" onClick={() => setShowScan(false)}>Close</Button>
                              </div>
                              <div className="mt-3 flex gap-2"><Input value={scanSearch} onChange={(e) => searchScans(e.target.value)} placeholder="Search scan..." className="h-9" /></div>
                              <div className="mt-3 max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">
                                {scanResults.length === 0 ? <span className="text-[11px] text-slate-400">No scans found</span> : scanResults.map((item: any) => <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addScan(item)}>{item.name}</button>)}
                              </div>
                              {scans.length > 0 && <div className="mt-3 space-y-2">{scans.map((scan) => <div key={scan.id} className="flex justify-between border rounded-lg p-2 text-[11px]"><span>{scan.name}</span><span className="font-bold">₦{scan.price}</span></div>)}</div>}
                              <div className="mt-3 flex gap-2">
                                <Button onClick={sendScansBulk} disabled={savingScan || !scans.length} className="bg-indigo-700">Send scans</Button>
                              </div>
                            </div>
                          )}

                          <div className="overflow-hidden rounded-[20px] border border-[#0f3d2e]/10 bg-white">
                            <div className="flex items-center justify-between bg-[#0f3d2e] px-4 py-2 text-[11px] font-black text-white"><span>💊 Drugs Prescribed</span><span>{prescriptionRows.length}</span></div>
                            {prescriptionRows.length === 0 ? <div className="p-4 text-[11px] text-slate-400">No drugs added yet</div> : <div className="space-y-2 p-3">{prescriptionRows.map((row) => <div key={row.id} className="flex justify-between border rounded-lg p-2 text-[11px]"><span>{row.drug_description}</span><span className="font-bold">{row.qty_once} × {row.time_freq}</span></div>)}</div>}
                            <div className="p-3"><div className="mb-2 flex gap-2"><Input value={drugSearch} onChange={(e) => searchDrugs(e.target.value)} placeholder="Search drug..." className="h-9" /></div><div className="max-h-28 overflow-auto rounded-xl border bg-slate-50 p-2 space-y-1">{drugResults.length === 0 ? <span className="text-[11px] text-slate-400">No drugs found</span> : drugResults.map((item: any) => <button key={`${item.code}-${item.name}`} className="w-full rounded-lg p-2 text-left text-[11px] hover:bg-white" onClick={() => addDrug(item)}>{item.name}</button>)}</div></div>
                            <div className="p-3"><Button disabled={savingRx || rxSent} onClick={sendPrescriptions} className={`h-8 w-full rounded-full text-[11px] font-black ${rxSent ? "bg-green-700" : "bg-[#0f3d2e]"}`}>{rxSent ? "Sent to pharmacy" : "Send prescriptions"}</Button></div>
                          </div>

                          <div className="rounded-[20px] border border-[#0f3d2e]/10 bg-white p-4"><Label className="mb-2 block text-[11px] font-black">Clinical Notes</Label><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add clinical notes..." className="min-h-[120px]" /></div>

                          <div className="flex items-center justify-between border-t bg-[#fdf6e3] p-3"><Button variant="outline" className="h-8 rounded-full bg-white text-xs" onClick={() => { setSelected(null); resetConsultationState(); changeView("queue"); }}>Cancel</Button><Button onClick={finishConsultation} disabled={saving} className="h-8 rounded-full bg-[#0f3d2e] px-5 text-xs font-black">Finish consultation</Button></div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {view === "review" && (
                <div className="space-y-3">
                  <Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}>
                    <ArrowLeft size={14} className="mr-2" />
                    Back to Dashboard
                  </Button>
                  {selected ? (
                    <Card className="overflow-hidden rounded-[24px] border-2 border-amber-200 bg-white shadow-xl">
                      <CardHeader className="flex flex-row items-center justify-between border-b bg-amber-50 py-3"><div className="flex items-center gap-3"><Button size="icon" variant="outline" className="rounded-full bg-white" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} /></Button><div><p className="text-[12px] uppercase tracking-wide text-[#0f3d2e]/60">Review</p><h3 className="text-[18px] font-black text-[#0f3d2e]">{selectedPatient?.full_name || "Patient"}</h3></div></div><Button variant="outline" className="rounded-full bg-white">Save review</Button></CardHeader>
                      <CardContent className="space-y-4 bg-[#fdf6e3]/30 p-4">{renderConsultDetails()}<div className="flex justify-between rounded-xl border bg-white p-4"><Button variant="outline" className="rounded-full" onClick={() => { setSelected(null); changeView("queue"); }}>Close</Button><Button className="rounded-full bg-[#0f3d2e]">Approve review</Button></div></CardContent>
                    </Card>
                  ) : (
                    <Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm">
                      <CardHeader className="flex items-center justify-between"><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Waiting Review</CardTitle><Badge className="bg-amber-100 text-amber-800">{reviewQueue.length}</Badge></CardHeader>
                      <CardContent className="space-y-3">{reviewQueue.length === 0 ? <p className="text-xs text-slate-400">No review items</p> : reviewQueue.map((item: any) => <button key={item.id} className="w-full rounded-xl border p-3 text-left" onClick={() => reviewPatient(item)}><div className="flex justify-between"><span className="font-bold text-[#0f3d2e]">{item.patient?.full_name || "Patient"}</span><span className="text-[10px] text-slate-500">{item.status}</span></div><p className="mt-1 text-[11px] text-slate-500">{item.chief_complaint || "No complaint"}</p></button>)}</CardContent>
                    </Card>
                  )}
                </div>
              )}

              {view === "ward-round" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Ward round</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">Admitted patient ward round view</CardContent></Card></div>}

              {view === "my-consultations" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">My consultations</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">Consultation history</CardContent></Card></div>}

              {view === "admissions" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Admissions</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">Admission records</CardContent></Card></div>}

              {view === "wards" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Wards</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">Ward list</CardContent></Card></div>}

              {view === "history" && <div className="space-y-3"><Button size="sm" variant="outline" className="h-9 rounded-full bg-white text-[12px] font-bold" onClick={() => { setSelected(null); changeView("queue"); }}><ArrowLeft size={14} className="mr-2" />Back to Dashboard</Button><Card className="rounded-[24px] border border-[#0f3d2e]/10 bg-white shadow-sm"><CardHeader><CardTitle className="text-[16px] font-black text-[#0f3d2e]">Patient history</CardTitle></CardHeader><CardContent className="text-sm text-slate-500">History timeline</CardContent></Card></div>}
            </>
          )}
        </main>
      </div>
    </div>
  );
