// @ts-nocheck
import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { useHospital } from "@/hooks/use-hospital"
import { useNavigate } from "@tanstack/react-router"
import { supabase } from "@/integrations/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Video, Clock, CheckCircle2, ShieldCheck, Loader2, Search } from "lucide-react"
import { HmoCoverageBadge, HmoListBadge } from "@/components/hospital/hmo-coverage-badge"
import { getHospitalOnlineConsultations, completeOnlineConsultation } from "@/lib/hospital-online-consultations.functions"

export const Route = createFileRoute("/_authenticated/hospital-telemedicine")({
  component: HospitalTelemedicinePage,
})


function HospitalTelemedicinePage() {
  const ctx = useHospital()
  const hospitalId = ctx.hospital?.id
  const navigate = useNavigate()
  const [bookings, setBookings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [serviceToCheck, setServiceToCheck] = useState("")
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  useEffect(() => {
    if (hospitalId) loadBookings()
    else if (!ctx.loading) setLoading(false)
  }, [hospitalId, ctx.loading])

  async function loadBookings() {
    setLoading(true)
    try {
      const data = await getHospitalOnlineConsultations({ data: { hospitalId } })
      setBookings(data || [])
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to load online consultations")
    } finally {
      setLoading(false)
    }
  }

  async function handleComplete(bookingId: string) {
    try {
      toast.loading("Completing consultation...")
      await completeOnlineConsultation({ data: { bookingId } })
      toast.dismiss()
      toast.success("Consultation completed")
      setBookings(prev => prev.filter(b => b.id !== bookingId))
    } catch (err: any) {
      toast.dismiss()
      toast.error(err.message || "Failed to complete")
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#0f766e]" />
        <p className="text-sm text-slate-500">Loading online consultations...</p>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Video className="w-7 h-7 text-[#0f766e]" /> Online Consultations
          </h1>
          <p className="text-sm text-slate-500">Doctor sees HMO COVERAGE only - No prices. Can raise unavailable alerts.</p>
        </div>
        <Button onClick={loadBookings} variant="outline" size="sm">Refresh</Button>
      </div>

      <div className="grid gap-2">
        <Card className="rounded-2xl bg-[#0f766e]/5 border-[#0f766e]/20">
          <CardContent className="p-4 flex gap-4 text-xs">
            <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-purple-600" /> <span><strong>PURPLE Badge</strong> = HMO Patient - Shows covered count, NO PRICE</span></div>
            <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> <span><strong>COVERED</strong> = In HMO tariff</span></div>
            <div className="flex items-center gap-2"><Badge className="bg-red-600 text-white text-[10px]">NOT IN TARIFF</Badge> <span>= Raise alert to HMO Desk</span></div>
          </CardContent>
        </Card>
      </div>

      {bookings.length === 0 ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="p-12 text-center">
            <Video className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <p className="font-bold">No online consultations waiting</p>
            <p className="text-sm text-slate-500">When a patient pays for online consultation, it will appear here with their HMO badge.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {bookings.map((booking: any) => (
            <Card key={booking.id} className="rounded-2xl border-slate-200 shadow-sm hover:border-[#0f766e]/30 transition overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <CardTitle className="text-base font-black">{booking.patientName}</CardTitle>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(booking.scheduledAt).toLocaleString()}</p>
                    <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded-xl">{booking.symptoms || "No symptoms provided"}</p>
                    <p className="text-xs text-slate-700 mt-1">Fee: ₦{((booking.feeKobo ?? 0) / 100).toLocaleString("en-NG")}{booking.hospitalShareKobo != null ? ` · Hospital share: ₦${(booking.hospitalShareKobo / 100).toLocaleString("en-NG")}` : ""}</p>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <HmoListBadge patientHmo={booking.patientHmo} hmoCoveredServices={booking.hmoCoveredServices} />
                    {booking.hmoEnrolleeId && <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded">{booking.hmoEnrolleeId}</span>}
                    <Badge className="bg-emerald-600 text-white text-[10px]">{booking.status}</Badge>
                  </div>
                </div>
                <div className="mt-3 p-2.5 rounded-xl bg-purple-50 border border-purple-100 text-[11px] text-purple-800 font-medium">
                  {booking.hmoStatus}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" /> Check if service/drug is covered for {booking.patientHmo}:
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g. Paracetamol 500mg, FBC, Chest Xray, MRI Brain"
                      value={selectedBookingId === booking.id ? serviceToCheck : ""}
                      onChange={(e) => {
                        setSelectedBookingId(booking.id)
                        setServiceToCheck(e.target.value)
                      }}
                      className="text-xs h-9 bg-white"
                    />
                  </div>
                  {selectedBookingId === booking.id && serviceToCheck && serviceToCheck.length > 2 && (
                    <HmoCoverageBadge
                      hospitalId={booking.hospitalId}
                      bookingId={booking.id}
                      patientHmo={booking.patientHmo}
                      serviceName={serviceToCheck}
                    />
                  )}
                  <p className="text-[10px] text-slate-500">Doctor sees: COVERED / NOT COVERED only. No price. If NOT COVERED, click "Send Alert to HMO Desk".</p>
                </div>

                <div className="flex gap-2">
                  {booking.status === "awaiting_doctor" && <Button
                    onClick={() => navigate({ to: "/consult/$bookingId", params: { bookingId: booking.id } })}
                    variant="outline"
                    className="flex-1 rounded-xl text-xs font-bold"
                  >
                    <Video className="w-4 h-4 mr-1" /> Join Video Call
                  </Button>}
                  <Button
                    onClick={() => handleComplete(booking.id)}
                    className="flex-1 bg-[#0f766e] hover:bg-[#0f766e]/90 text-white rounded-xl text-xs font-black"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Complete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
