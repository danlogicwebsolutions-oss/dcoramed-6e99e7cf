// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useHospital } from "@/hooks/use-hospital";
import { toast } from "sonner";
import { ArrowLeft, CheckCheck, MessagesSquare, RefreshCw, Search, Send, UserRound } from "lucide-react";

export const Route = createFileRoute("/_authenticated/hospital-staff-chat")({
  head: () => ({
    meta: [
      { title: "Staff Chat — D-Coramed" },
      { name: "description", content: "Chat with hospital staff." },
      { property: "og:title", content: "Staff Chat — D-Coramed" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StaffChat,
});

type Any = Record<string, any>;

function initials(name?: string | null) {
  const s = String(name || "?").trim() || "?";
  return s.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("") || "?";
}
function fmtTime(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" });
}
function fmtDay(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return "Today";
  const y = new Date(today); y.setDate(today.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
}
// hospital_staff_messages schema drift: accept every column name variant.
function msgSender(m: Any) { return m.sender_id ?? m.sender_user_id ?? m.from_user_id ?? m.sender ?? m.from_id ?? null; }
function msgReceiver(m: Any) { return m.receiver_id ?? m.receiver_user_id ?? m.recipient_id ?? m.to_user_id ?? m.receiver ?? m.to_id ?? null; }
function msgText(m: Any) { return String(m.message ?? m.content ?? m.body ?? m.text ?? "").trim(); }
function msgTime(m: Any) { return m.created_at ?? m.createdAt ?? m.sent_at ?? null; }
function staffUserId(s: Any) { return s.user_id ?? s.userId ?? s.auth_user_id ?? null; }
function staffName(s: Any) { return s.full_name ?? s.name ?? s.display_name ?? "Staff"; }
function staffRole(s: Any) { return s.job_role ?? s.jobRole ?? s.role ?? s.position ?? s.designation ?? ""; }
function staffDept(s: Any) { return s.department ?? s.department_name ?? s.dept ?? ""; }

function StaffChat() {
  const ctx = useHospital();
  const { user } = useAuth();
  const hospitalId = ctx.hospital?.id ?? null;
  const [myStaff, setMyStaff] = useState<Any | null>(null);
  const [myStaffChecked, setMyStaffChecked] = useState(false);
  const [staffList, setStaffList] = useState<Any[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Any[]>([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const selectedUserIdRef = useRef<string | null>(null);
  selectedUserIdRef.current = selectedUserId;

  const selectedStaff = useMemo(() => staffList.find((s) => staffUserId(s) === selectedUserId) ?? null, [staffList, selectedUserId]);
  const effectiveHospitalId = myStaff?.hospital_id ?? hospitalId ?? null;

  const loadStaff = useCallback(async () => {
    if (!user) return;
    setStaffLoading(true);
    setLoadError(null);
    try {
      // 1) Who am I in hospital_staff? Guard is hospital_staff.user_id + is_active ONLY. No role list.
      let me: Any | null = null;
      const meRes: any = await supabase.from("hospital_staff").select("*").eq("user_id", user.id).maybeSingle();
      if (!meRes.error) me = meRes.data ?? null;
      else {
        // Fallback: list then find (handles RLS / maybeSingle quirks)
        const allMe: any = await supabase.from("hospital_staff").select("*").eq("user_id", user.id).limit(5);
        if (!allMe.error && Array.isArray(allMe.data) && allMe.data.length) me = allMe.data[0];
        else if (meRes.error) throw meRes.error;
      }
      setMyStaff(me);
      setMyStaffChecked(true);
      if (!me) { setStaffList([]); return; }
      // is_active === false means blocked. null / true means active.
      if (me.is_active === false) { setStaffList([]); return; }
      const hid = me.hospital_id ?? hospitalId ?? null;
      // 2) Staff list: same hospital first, all hospitals fallback. Exclude current user.
      let list: Any[] = [];
      if (hid) {
        const r: any = await supabase.from("hospital_staff").select("*").eq("hospital_id", hid).order("full_name", { ascending: true }).limit(500);
        if (!r.error) list = (r.data ?? []) as Any[];
        else {
          const r2: any = await supabase.from("hospital_staff").select("*").order("full_name", { ascending: true }).limit(500);
          if (!r2.error) list = ((r2.data ?? []) as Any[]).filter((s: Any) => String(s.hospital_id ?? "") === String(hid));
          else throw r2.error;
        }
      }
      if (!list.length) {
        const rAll: any = await supabase.from("hospital_staff").select("*").order("full_name", { ascending: true }).limit(500);
        if (!rAll.error) list = (rAll.data ?? []) as Any[];
      }
      const cleaned = (list ?? [])
        .filter((s: Any) => staffUserId(s) && String(staffUserId(s)) !== String(user.id))
        .filter((s: Any) => s.is_active !== false)
        .sort((a: Any, b: Any) => String(staffName(a)).localeCompare(String(staffName(b))));
      // De-dupe by user_id (staff table can have duplicate rows)
      const seen = new Set<string>();
      const deduped: Any[] = [];
      for (const s of cleaned) {
        const k = String(staffUserId(s));
        if (seen.has(k)) continue;
        seen.add(k);
        deduped.push(s);
      }
      setStaffList(deduped);
    } catch (e: any) {
      setLoadError(e?.message || "Could not load staff list");
      toast.error(e?.message || "Could not load staff list");
    } finally {
      setStaffLoading(false);
    }
  }, [user, hospitalId]);

  const loadMessages = useCallback(async (otherUserId: string | null) => {
    if (!user || !otherUserId) { setMessages([]); return; }
    setMsgLoading(true);
    try {
      let data: Any[] = [];
      // hospital_staff_messages ONLY. Never staff_messages.
      const hid = effectiveHospitalId;
      let res: any = null;
      if (hid) {
        res = await supabase.from("hospital_staff_messages").select("*").eq("hospital_id", hid).order("created_at", { ascending: true }).limit(500);
        if (res.error && /hospital_id/i.test(String(res.error.message || ""))) {
          res = await supabase.from("hospital_staff_messages").select("*").order("created_at", { ascending: true }).limit(500);
        }
      } else {
        res = await supabase.from("hospital_staff_messages").select("*").order("created_at", { ascending: true }).limit(500);
      }
      if (res?.error) throw res.error;
      data = (res?.data ?? []) as Any[];
      // Keep only this 1-to-1 conversation, both directions.
      const mine = String(user.id);
      const other = String(otherUserId);
      const convo = data.filter((m: Any) => {
        const s = String(msgSender(m) ?? "");
        const r = String(msgReceiver(m) ?? "");
        return (s === mine && r === other) || (s === other && r === mine);
      });
      // Sort by created_at in case DB order differs
      convo.sort((a: Any, b: Any) => {
        const ta = new Date(msgTime(a) || 0).getTime();
        const tb = new Date(msgTime(b) || 0).getTime();
        return ta - tb;
      });
      setMessages(convo);
      // Mark their messages to me as read - best effort, ignore missing-column errors.
      try {
        const unread = convo.filter((m: Any) => String(msgReceiver(m)) === mine && m.is_read !== true);
        if (unread.length) {
          await supabase.from("hospital_staff_messages").update({ is_read: true } as never).eq("hospital_id", hid ?? "").eq("receiver_id", mine).eq("sender_id", other);
        }
      } catch {}
    } catch (e: any) {
      toast.error(e?.message || "Could not load messages");
    } finally {
      setMsgLoading(false);
    }
  }, [user, effectiveHospitalId]);

  useEffect(() => { void loadStaff(); }, [loadStaff]);
  useEffect(() => { void loadMessages(selectedUserId); }, [selectedUserId, loadMessages]);

  // Realtime: reload only when a message in this conversation arrives.
  useEffect(() => {
    if (!effectiveHospitalId) return;
    const ch = supabase.channel(`staff-chat-${effectiveHospitalId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "hospital_staff_messages", filter: `hospital_id=eq.${effectiveHospitalId}` }, () => {
        const other = selectedUserIdRef.current;
        if (other) void loadMessages(other);
      })
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [effectiveHospitalId, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, selectedUserId]);

  const visibleStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return staffList;
    return staffList.filter((s) => `${staffName(s)} ${staffRole(s)} ${staffDept(s)}`.toLowerCase().includes(q));
  }, [staffList, search]);

  async function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    if (!user) { toast.error("You must be signed in"); return; }
    if (!selectedUserId) { toast.error("Choose a staff member first"); return; }
    if (!myStaff) { toast.error("Your account is not linked as hospital staff"); return; }
    if (!effectiveHospitalId) { toast.error("No hospital linked to your staff record"); return; }
    setSending(true);
    try {
      const base = { hospital_id: effectiveHospitalId, sender_id: user.id, receiver_id: selectedUserId };
      // Try column-name variants in order. First success wins.
      const attempts: Any[] = [
        { ...base, message: text },
        { ...base, content: text },
        { hospital_id: effectiveHospitalId, sender_user_id: user.id, receiver_user_id: selectedUserId, message: text },
        { ...base, body: text },
        { ...base, text },
      ];
      let lastErr: any = null;
      let ok = false;
      for (const payload of attempts) {
        const res: any = await supabase.from("hospital_staff_messages").insert(payload as never).select("*").maybeSingle();
        if (!res.error) { ok = true; if (res.data) setMessages((prev) => [...prev, res.data]); break; }
        lastErr = res.error;
        const msg = String(res.error.message || "");
        // Only retry on missing-column errors. RLS / other errors should surface at once.
        if (!/column .*does not exist|column .*not found|schema cache|Could not find/i.test(msg)) break;
      }
      if (!ok) throw lastErr || new Error("Could not send message");
      setDraft("");
      void loadMessages(selectedUserId);
    } catch (e: any) {
      toast.error(e?.message || "Could not send message");
    } finally {
      setSending(false);
    }
  }

  if (!myStaffChecked && !staffLoading) {
    return <div className="flex min-h-screen items-center justify-center bg-[#EEF6FF] text-sm text-slate-500">Loading staff chat…</div>;
  }

  const notStaff = myStaffChecked && !myStaff;
  const blocked = myStaff && myStaff.is_active === false;

  return (
    <div className="min-h-screen bg-[#EEF6FF] p-3 sm:p-5">
      <div className="mx-auto max-w-[1200px] overflow-hidden rounded-3xl bg-white shadow-xl">
        <div className="flex flex-wrap items-center gap-3 bg-[#0056D2] px-5 py-4 text-white">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20"><MessagesSquare className="h-6 w-6" /></div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold">Staff Chat</h1>
            <p className="text-xs text-white/80">Chat with any hospital staff member • {myStaff ? staffName(myStaff) : "Staff"} {myStaff && staffRole(myStaff) ? `• ${staffRole(myStaff)}` : ""}</p>
          </div>
          <button type="button" onClick={() => { void loadStaff(); if (selectedUserId) void loadMessages(selectedUserId); }} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#0056D2] hover:bg-[#EFF6FF]" aria-label="Refresh"><RefreshCw className="h-4 w-4" /> Refresh</button>
        </div>

        {notStaff ? (
          <div className="p-6 text-center">
            <p className="font-bold text-slate-900">Your account is not linked as hospital staff yet.</p>
            <p className="mt-1 text-sm text-slate-500">Ask your hospital administrator to add you in hospital_staff with your user_id. Staff Chat uses hospital_staff only — no role list.</p>
          </div>
        ) : blocked ? (
          <div className="p-6 text-center">
            <p className="font-bold text-red-700">Your staff account is inactive.</p>
            <p className="mt-1 text-sm text-slate-500">Ask your hospital administrator to set is_active = true in hospital_staff.</p>
          </div>
        ) : loadError && !staffList.length ? (
          <div className="p-6 text-center">
            <p className="font-bold text-red-700">Could not load staff list</p>
            <p className="mt-1 text-sm text-slate-500">{loadError}</p>
            <button type="button" onClick={() => void loadStaff()} className="mt-3 rounded-full bg-[#0056D2] px-5 py-2 text-sm font-bold text-white">Retry</button>
          </div>
        ) : (
          <div className="grid md:grid-cols-[300px_1fr]">
            {/* LEFT: staff list */}
            <div className={`border-r border-slate-200 ${selectedUserId ? "hidden md:block" : "block"}`}>
              <div className="p-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff…" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 pl-9 text-sm outline-none focus:border-[#0056D2]" />
                </div>
                <p className="mt-2 px-1 text-xs font-bold text-slate-500">{visibleStaff.length} staff • Tap a name to chat</p>
              </div>
              <div className="max-h-[70vh] overflow-y-auto pb-3">
                {staffLoading ? <p className="p-4 text-center text-sm text-slate-500">Loading staff…</p> : null}
                {!staffLoading && visibleStaff.length === 0 ? <p className="p-4 text-center text-sm text-slate-500">{search.trim() ? `No staff match “${search.trim()}”.` : "No other staff found."}</p> : null}
                {visibleStaff.map((s) => {
                  const uid = String(staffUserId(s));
                  const isSel = uid === String(selectedUserId);
                  return (
                    <button key={uid} type="button" onClick={() => setSelectedUserId(uid)} className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#EFF6FF] ${isSel ? "bg-[#EFF6FF] border-l-4 border-[#0056D2]" : ""}`}>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0056D2] text-xs font-bold text-white">{initials(staffName(s))}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-slate-900">{staffName(s)}</span>
                        <span className="block truncate text-xs text-slate-500">{[staffRole(s), staffDept(s)].filter(Boolean).join(" • ") || "Staff"}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: conversation */}
            <div className={`flex min-h-[70vh] flex-col ${selectedUserId ? "flex" : "hidden md:flex"}`}>
              {!selectedUserId ? (
                <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                  <MessagesSquare className="mb-2 h-10 w-10 text-slate-300" />
                  <p className="font-bold text-slate-900">Choose a staff member</p>
                  <p className="mt-1 text-sm text-slate-500">Tap any name on the left to start chatting.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
                    <button type="button" onClick={() => setSelectedUserId(null)} className="md:hidden rounded-full border border-slate-200 p-2" aria-label="Back to staff list"><ArrowLeft className="h-4 w-4" /></button>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0056D2] text-xs font-bold text-white">{initials(selectedStaff ? staffName(selectedStaff) : "?")}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900">{selectedStaff ? staffName(selectedStaff) : "Staff"}</p>
                      <p className="truncate text-xs text-slate-500">{selectedStaff ? [staffRole(selectedStaff), staffDept(selectedStaff)].filter(Boolean).join(" • ") : ""}</p>
                    </div>
                    <button type="button" onClick={() => void loadMessages(selectedUserId)} className="rounded-full border border-slate-200 p-2" aria-label="Refresh messages"><RefreshCw className="h-4 w-4" /></button>
                  </div>

                  <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4">
                    {msgLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading messages…</p> : null}
                    {!msgLoading && messages.length === 0 ? (
                      <div className="py-10 text-center">
                        <p className="font-bold text-slate-900">No messages yet</p>
                        <p className="mt-1 text-sm text-slate-500">Say hello to {selectedStaff ? staffName(selectedStaff) : "this staff member"}.</p>
                      </div>
                    ) : null}
                    {messages.map((m, idx) => {
                      const mine = String(msgSender(m)) === String(user?.id);
                      const showDay = idx === 0 || fmtDay(msgTime(messages[idx - 1])) !== fmtDay(msgTime(m));
                      return (
                        <div key={m.id ?? idx}>
                          {showDay ? <p className="my-2 text-center text-[11px] font-bold text-slate-400">{fmtDay(msgTime(m))}</p> : null}
                          <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm shadow-sm ${mine ? "bg-[#0056D2] text-white rounded-br-sm" : "bg-white text-slate-900 border border-slate-200 rounded-bl-sm"}`}>
                              <p className="whitespace-pre-wrap break-words">{msgText(m)}</p>
                              <p className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${mine ? "text-white/70" : "text-slate-400"}`}>{fmtTime(msgTime(m))} {mine ? <CheckCheck className="h-3 w-3" /> : null}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>

                  <form onSubmit={(e) => { e.preventDefault(); void sendMessage(); }} className="flex items-center gap-2 border-t border-slate-200 p-3">
                    <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${selectedStaff ? staffName(selectedStaff) : ""}…`} className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-[#0056D2]" />
                    <button type="submit" disabled={sending || !draft.trim()} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0056D2] text-white disabled:opacity-50" aria-label="Send message"><Send className="h-4 w-4" /></button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <p className="mx-auto mt-3 max-w-[1200px] text-center text-xs text-slate-400">Staff Chat uses hospital_staff_messages only. If messages do not appear, paste _authenticated.tsx from the last turn too — it contains the Staff Chat bypass.</p>
    </div>
  );
}
