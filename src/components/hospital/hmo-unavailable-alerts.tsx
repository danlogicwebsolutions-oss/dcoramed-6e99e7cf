// @ts-nocheck
import { useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { AlertTriangle, CheckCircle2, Plus, ShieldAlert, Loader2 } from "lucide-react"

const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

export function HmoUnavailableAlerts({ hospitalId }: { hospitalId?: string }) {
  const hid = hospitalId || HARDCODED_HOSPITAL_ID
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [priceKobo, setPriceKobo] = useState<Record<string, string>>({})

  useEffect(() => { loadAlerts() }, [])

  async function loadAlerts() {
    setLoading(true)
    const { data } = await supabase.from("hmo_unavailable_service_requests")
      .select("*").eq("hospital_id", hid).eq("status", "pending").order("created_at", { ascending: false }).limit(50)
    setAlerts(data || [])
    setLoading(false)
  }

  async function handleAddToTariff(alert: any) {
    const kobo = parseInt(priceKobo[alert.id] || "0")
    if (!kobo || kobo < 100) { toast.error("Enter price in kobo (e.g. 50000 = ₦500)"); return }
    
    try {
      toast.loading(`Adding ${alert.service_name} to ${alert.hmo_name} tariff...`)
      
      // Add to hmo_tariffs
      const { error } = await supabase.from("hmo_tariffs").insert({
        hospital_id: hid,
        hmo: alert.hmo_name,
        code: alert.service_code || alert.service_name.substring(0, 20).toUpperCase(),
        name: alert.service_name,
        category: alert.category || 'DRUG',
        price_kobo: kobo
      })

      if (error) throw error

      // Mark alert as resolved
      await supabase.from("hmo_unavailable_service_requests").update({
        status: 'added_to_tariff',
        resolved_at: new Date().toISOString()
      }).eq("id", alert.id)

      toast.dismiss()
      toast.success(`${alert.service_name} added to ${alert.hmo_name} tariff at ₦${(kobo/100).toLocaleString()}`)
      loadAlerts()
    } catch (err: any) {
      toast.dismiss()
      toast.error(err.message || "Failed to add tariff")
    }
  }

  async function handleDismiss(id: string) {
    await supabase.from("hmo_unavailable_service_requests").update({ status: 'rejected' }).eq("id", id)
    toast.success("Alert dismissed")
    loadAlerts()
  }

  if (loading) return <div className="p-6 flex justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>

  if (alerts.length === 0) {
    return (
      <Card className="rounded-2xl border-dashed">
        <CardContent className="p-8 text-center">
          <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
          <p className="font-bold text-sm">No pending unavailable alerts</p>
          <p className="text-xs text-slate-500">When doctors flag a service not in HMO tariff, it appears here.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="font-black text-sm flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-amber-600" /> HMO Unavailable Service Alerts ({alerts.length})</h3>
      {alerts.map(alert => (
        <Card key={alert.id} className="rounded-2xl border-amber-200 bg-amber-50/30">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-black text-sm flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-600" /> {alert.service_name}</p>
                <p className="text-xs mt-1"><Badge className="bg-purple-600 text-white mr-2">{alert.hmo_name}</Badge><Badge variant="outline" className="text-[10px]">{alert.category}</Badge></p>
                <p className="text-xs text-slate-600 mt-2 bg-white p-2 rounded-xl border">{alert.reason || 'No reason provided'}</p>
                <p className="text-[10px] text-slate-400 mt-1">{new Date(alert.created_at).toLocaleString()} • By doctor {alert.requested_role}</p>
              </div>
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="text-[10px] font-bold text-slate-600">Set Price (Kobo) - Only HMO Desk sees price</label>
                <Input placeholder="50000 = ₦500" value={priceKobo[alert.id] || ""} onChange={e => setPriceKobo(prev => ({ ...prev, [alert.id]: e.target.value }))} className="h-8 text-xs bg-white" />
              </div>
              <Button onClick={() => handleAddToTariff(alert)} size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs gap-1 rounded-xl"><Plus className="w-3.5 h-3.5" /> Add to Tariff</Button>
              <Button onClick={() => handleDismiss(alert.id)} variant="outline" size="sm" className="text-xs rounded-xl">Dismiss</Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
