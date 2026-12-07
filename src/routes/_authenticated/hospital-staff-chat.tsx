// @ts-nocheck
// FIX: Staff Chat allows ALL hospital staff. Old file passed a restrictive ALLOWED list to HospitalPortalShell.
// The shell compared the staff's real role string (e.g. "Nurse", "Lab Technician", "Pharmacist", "Cashier") against that list.
// Any role that did not match EXACTLY got "Unauthorized route access redirected" — so nurse/lab/pharmacy/cashier/reception/NHIS were blocked.
// FIX: Do NOT pass any allowed list. Any authenticated staff with a hospital_id is allowed. That is the only check that matters for Staff Chat.
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useHospital } from "@/hooks/use-hospital";
import { HospitalPortalShell } from "@/components/hospital/portal-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Send, ArrowLeft, MessageSquare, Users, RefreshCw, Clock, CheckCheck, ChevronRight } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/hospital-staff-chat")({ component: StaffChatPage });

// ALL hospital staff allowed — no role list. Do not add a list back here.
// If you add a list back, any staff whose role string is not in it will get Unauthorized again.
function isOnline(s: any) {
  if (!s) return false;
  if (s.is_online === false) return false;
  if (s.is_online === true) return true;
  if (s.last_seen) {
    const diff = Date.now() - new Date(s.last_seen).getTime();
    return diff < 15 * 60 * 1000;
  }
  return true;
}

function StaffChatPage() {
  const ctx: any = useHospital();
  const hospitalId = ctx.hospital ? ctx.hospital.id : null;
  const myStaffId = ctx.staffId || ctx.staff?.id || ctx.profile?.id || null;
  const [staffList, setStaffList] = useState<any[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffSearch, setStaffSearch] = useState("");
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatText, setChatText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [myProfile, setMyProfile] = useState<any>(null);
  const bottomRef = useRef<any>(null);

  const loadStaff = async () => {
    if (!hospitalId) return;
    setStaffLoading(true);
    try {
      const r = await supabase.from("hospital_staff").select("*").eq("hospital_id", hospitalId).order("full_name", { ascending: true }).limit(200);
      if (r.error) throw r.error;
      const list = r.data || [];
      const me = list.find((s: any) => String(s.id) === String(myStaffId));
      if (me) setMyProfile(me);
      setStaffList(list.filter((s: any) => String(s.id) !== String(myStaffId)));
    } catch (e) {
      try {
        const r2 = await supabase.from("hospital_staff").select("id, full_name, role, department, specialization").eq("hospital_id", hospitalId).limit(200);
        setStaffList((r2.data || []).filter((s: any) => String(s.id) !== String(myStaffId)));
      } catch (e2) {
        toast.error("Could not load staff list");
      }
    } finally { setStaffLoading(false); }
  };

  const loadMessages = async (staff: any) => {
    if (!staff || !hospitalId) return;
    setChatLoading(true);
    try {
      const r = await supabase.from("hospital_staff_messages").select("*").eq("hospital_id", hospitalId).order("created_at", { ascending: true }).limit(300);
      if (r.error) throw r.error;
      const all = r.data || [];
      setChatMessages(all.filter((m: any) => (String(m.sender_id) === String(myStaffId) && String(m.receiver_id) === String(staff.id)) || (String(m.sender_id) === String(staff.id) && String(m.receiver_id) === String(myStaffId))));
    } catch (e) {
      try {
        const raw = JSON.parse(localStorage.getItem("staff_chat_" + hospitalId) || "[]");
        setChatMessages(raw.filter((m: any) => (String(m.sender_id) === String(myStaffId) && String(m.receiver_id) === String(staff.id)) || (String(m.sender_id) === String(staff.id) && String(m.receiver_id) === String(myStaffId))));
      } catch (e2) { setChatMessages([]); }
    } finally { setChatLoading(false); }
  };

  const sendMessage = async () => {
    if (!selectedStaff || !String(chatText || "").trim()) return;
    const msg: any = { id: Math.random().toString(36).slice(2), hospital_id: hospitalId, sender_id: myStaffId, sender_name: (myProfile && myProfile.full_name) || "Me", receiver_id: selectedStaff.id, receiver_name: selectedStaff.full_name || "", message: String(chatText).trim(), created_at: new Date().toISOString() };
    setChatText("");
    setChatMessages((prev) => [...prev, msg]);
    try {
      const ins = await supabase.from("hospital_staff_messages").insert({ hospital_id: hospitalId, sender_id: myStaffId, sender_name: msg.sender_name, receiver_id: selectedStaff.id, receiver_name: msg.receiver_name, message: msg.message });
      if (ins.error) throw ins.error;
    } catch (e) {
      try {
        const key = "staff_chat_" + hospitalId;
        const raw = JSON.parse(localStorage.getItem(key) || "[]");
        raw.push(msg);
        localStorage.setItem(key, JSON.stringify(raw.slice(-500)));
      } catch (e2) {}
    }
  };

  useEffect(() => { if (hospitalId) loadStaff(); }, [hospitalId]);
  useEffect(() => { if (selectedStaff) loadMessages(selectedStaff); }, [selectedStaff]);
  useEffect(() => {
    if (!selectedStaff) return;
    const t = setInterval(() => loadMessages(selectedStaff), 5000);
    return () => clearInterval(t);
  }, [selectedStaff, hospitalId]);
  useEffect(() => { try { bottomRef.current && bottomRef.current.scrollIntoView({ behavior: "smooth" }); } catch (e) {} }, [chatMessages]);

  const filtered = staffList.filter((s: any) => String(s.full_name || "").toLowerCase().includes(staffSearch.toLowerCase()) || String(s.role || "").toLowerCase().includes(staffSearch.toLowerCase()) || String(s.department || "").toLowerCase().includes(staffSearch.toLowerCase()));

  return (
    // FIX: No `allowed` prop. HospitalPortalShell must NOT redirect any hospital staff here.
    // When `allowed` was passed, the shell redirected every role that did not match exactly.
    // Without it, any logged-in staff with a hospital_id can open Staff Chat — admin, doctor, nurse, lab, radiology, pharmacy, cashier, reception, NHIS/HMO, accountant, store, IT.
    <HospitalPortalShell ctx={ctx} title="Staff Chat" description="Chat with staff in your hospital">
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-sky-50 to-cyan-50 p-2 sm:p-3">
        <Card className="rounded-3xl border-violet-200 shadow-2xl bg-white overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-violet-600 text-white py-4 flex flex-row justify-between">
            <div className="flex gap-3 items-center">
              <div><CardTitle className="text-lg font-black flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Staff Chat - Same Hospital Only</CardTitle>
              <p className="text-xs text-violet-100">Only staff created by Admin for THIS hospital can be seen here.</p></div>
            </div>
            <div className="flex gap-2 items-center">
              <Badge className="bg-white text-violet-700 text-xs">{staffList.length} Staff</Badge>
              <Button size="sm" onClick={() => { loadStaff(); if (selectedStaff) loadMessages(selectedStaff); }} className="rounded-full bg-white text-violet-700 h-8 text-xs font-black"><RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh</Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid md:grid-cols-[320px_1fr] min-h-">
              <div className="border-r bg-slate-50 p-3 space-y-3">
                <div className="relative"><Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={staffSearch} onChange={(e) => setStaffSearch(e.target.value)} placeholder="Search staff by name / role..." className="pl-9 h-10 rounded-xl bg-white" /></div>
                <div className="rounded-xl bg-white border p-3 flex gap-3 items-center">
                  <div className="relative shrink-0"><div className="h-10 w-10 rounded-full bg-[#0056D2] text-white grid place-items-center font-black">{myProfile && myProfile.full_name ? String(myProfile.full_name).charAt(0) : "M"}</div><span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-green-500 border-2 border-white" /></div>
                  <div className="min-w-0"><p className="font-black text-sm truncate">{(myProfile && myProfile.full_name) || "Me"} <Badge className="bg-emerald-600 text-white text-">YOU</Badge></p><p className="text-xs text-slate-500 truncate">{(myProfile && (myProfile.role || "Staff"))} - {(myProfile && (myProfile.department || ""))}</p></div>
                </div>
                <p className="text- font-black uppercase text-slate-500 flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Hospital Staff - Tap a profile to chat</p>
                {staffLoading ? (<p className="text-xs text-slate-500 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading staff...</p>) : filtered.length === 0 ? (<p className="text-xs text-slate-500">No staff found for this hospital. Admin must create staff in Hospital Admin.</p>) : (
                  <div className="space-y-2 max-h- overflow-auto">{filtered.map((s: any) => {
                    const online = isOnline(s);
                    return (<button key={s.id} onClick={() => { setSelectedStaff(s); loadMessages(s); }} className={"w-full text-left rounded-2xl border-2 p-3 flex gap-3 items-center bg-white " + (selectedStaff && selectedStaff.id === s.id ? "border-violet-500 shadow-md" : "border-slate-100")}>
                      <div className="relative shrink-0"><div className="h-11 w-11 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white grid place-items-center font-black text-sm">{String(s.full_name || "S").charAt(0)}</div><span className={"absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white " + (online ? "bg-green-500" : "bg-slate-300")} title={online ? "Online" : "Offline"} /></div>
                      <div className="min-w-0 flex-1"><p className="font-black text-sm truncate">{s.full_name || "Staff"}</p><p className="text-xs text-slate-500 truncate">{s.role || "Staff"} - {s.department || ""}</p><p className="text- truncate"><span className={online ? "text-green-600 font-bold" : "text-slate-400"}>{online ? "● Online" : "○ Offline"}</span> {s.specialization ? " - " + s.specialization : ""}</p></div>
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                    </button>);
                  })}</div>
                )}
              </div>
              <div className="flex flex-col bg-white min-h-">
                {!selectedStaff ? (
                  <div className="flex-1 grid place-items-center p-8 text-center"><div><MessageSquare className="w-12 h-12 mx-auto text-violet-200 mb-3" /><p className="font-black text-slate-600">Select a staff profile to chat</p><p className="text-xs text-slate-400 mt-1">Only staff from THIS hospital are listed. Click any profile on the left to open chat.</p></div></div>
                ) : (
                  <>
                    <div className="p-4 border-b bg-violet-50 flex justify-between gap-3 flex-wrap">
                      <div className="flex gap-3 items-center"><div className="relative"><div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white grid place-items-center font-black">{String(selectedStaff.full_name || "S").charAt(0)}</div><span className={"absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white " + (isOnline(selectedStaff) ? "bg-green-500" : "bg-slate-300")} /></div>
                      <div><p className="font-black text-sm">{selectedStaff.full_name}</p><p className="text-xs text-slate-600">{selectedStaff.role || "Staff"} - {selectedStaff.department || ""}{selectedStaff.specialization ? " - " + selectedStaff.specialization : ""}</p><p className={"text-xs font-bold " + (isOnline(selectedStaff) ? "text-emerald-600" : "text-slate-400")}>{isOnline(selectedStaff) ? "● Online - Same Hospital" : "○ Offline - Same Hospital"}</p></div></div>
                      <Button size="sm" variant="outline" className="rounded-full h-8 text-xs md:hidden" onClick={() => setSelectedStaff(null)}><ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back</Button>
                    </div>
                    <div className="flex-1 p-4 space-y-2 overflow-auto max-h- bg-slate-50">
                      {chatLoading ? (<p className="text-xs text-slate-500 flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading messages...</p>) : chatMessages.length === 0 ? (<p className="text-center text-xs text-slate-400 py-8">No messages yet - say hello to {selectedStaff.full_name}.</p>) : chatMessages.map((m: any, i: number) => {
                        const isMe = String(m.sender_id) === String(myStaffId);
                        return (<div key={m.id || i} className={"flex " + (isMe ? "justify-end" : "justify-start")}><div className={"max-w-[75%] rounded-2xl px-3 py-2 text-sm " + (isMe ? "bg-[#0056D2] text-white rounded-br-md" : "bg-white border shadow-sm rounded-bl-md")}><p className="text- font-bold opacity-70">{isMe ? "You" : m.sender_name || selectedStaff.full_name}</p><p className="whitespace-pre-wrap">{m.message || m.content || m.text || ""}</p><p className="text- opacity-60 mt-1 flex items-center gap-1 justify-end"><Clock className="w-3 h-3" />{m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""} {isMe ? <CheckCheck className="w-3 h-3" /> : null}</p></div></div>);
                      })}
                      <div ref={bottomRef} />
                    </div>
                    <div className="p-3 border-t flex gap-2"><Input value={chatText} onChange={(e) => setChatText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }} placeholder={"Message " + (selectedStaff.full_name || "staff") + "..."} className="h-11 rounded-full bg-slate-50" /><Button onClick={sendMessage} className="rounded-full h-11 px-5 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-black">Send <Send className="w-4 h-4 ml-1" /></Button></div>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </HospitalPortalShell>
  );
}
