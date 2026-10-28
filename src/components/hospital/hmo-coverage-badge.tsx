// @ts-nocheck
import { useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"
import { CheckCircle2, AlertTriangle, Send, ShieldCheck, Search, Loader2 } from "lucide-react"
import { checkOnlinePatientHmoCoverage, raiseOnlineUnavailableService } from "@/server/hospital-online-consultations-server"

type Props = {
  hospitalId: string
  bookingId?: string // For online consultation
  encounterId?: string // For in-person
  patientHmo: string
  serviceName?: string // If checking a specific service like "Paracetamol"
  onCoverageChecked?: (covered: boolean) => void
  compact?: boolean // For list view
}

export function HmoCoverageBadge({ hospitalId, bookingId, encounterId, patientHmo, serviceName, onCoverageChecked, compact = false }: Props) {
  const [coverage, setCoverage] = useState<{ covered: boolean; hmo: string; reason?: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [showRaise, setShowRaise] = useState(false)
  const [raiseReason, setRaiseReason] = useState("")
  const [raising, setRaising] = useState(false)

  const isPrivate = !patientHmo || patientHmo === 'none' || patientHmo.toLowerCase() === 'private' || patientHmo === 'UNKNOWN'
  const hmoUpper = (patientHmo || 'PRIVATE').toUpperCase()

  useEffect(() => {
    if (serviceName && hospitalId && !isPrivate) {
      checkCoverage(serviceName)
    }
  }, [serviceName, patientHmo])

  async function checkCoverage(service: string) {
    if (!service || isPrivate) return
    setLoading(true)
    try {
      let result
      if (bookingId) {
        result = await checkOnlinePatientHmoCoverage({ hospitalId, bookingId, serviceName: service })
      } else {
        // For in-person, use RPC
        const { data } = await supabase.rpc('hms_check_hmo_coverage', {
          _hospital_id: hospitalId,
          _hmo_name: patientHmo,
          _service_name: service
        })
        result = data
      }
      setCoverage(result)
      onCoverageChecked?.(result?.covered ?? true)
      if (!result?.covered) setShowRaise(true)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleRaise() {
    if (!serviceName) { toast.error("Enter service name"); return }
    setRaising(true)
    try {
      if (bookingId) {
        await raiseOnlineUnavailableService({
          hospitalId,
          bookingId,
          serviceName: serviceName,
          category: 'DRUG',
          reason: raiseReason || `Doctor: ${serviceName} needed for ${patientHmo} but not in tariff`
        })
      } else if (encounterId) {
        await supabase.rpc('hms_raise_unavailable_service', {
          _hospital_id: hospitalId,
          _encounter_id: encounterId,
          _service_name: serviceName,
          _category: 'DRUG',
          _reason: raiseReason
        })
      } else {
        // Direct insert fallback
        await supabase.from('hmo_unavailable_service_requests').insert({
          hospital_id: hospitalId,
          hmo_name: patientHmo,
          service_name: serviceName,
          reason: raiseReason,
          status: 'pending'
        })
      }
      toast.success(`Alert sent! "${serviceName}" flagged as unavailable for ${patientHmo}. HMO Desk notified.`)
      setShowRaise(false)
      setRaiseReason("")
    } catch (err: any) {
      toast.error(err.message || "Failed to raise alert")
    } finally {
      setRaising(false)
    }
  }

  if (isPrivate) {
    return compact ? (
      <Badge className="bg-slate-100 text-slate-700 border-slate-200 text-[10px]">PRIVATE - All Services</Badge>
    ) : (
      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
        <CheckCircle2 className="w-4 h-4 text-slate-500" />
        <span className="text-xs font-bold text-slate-700">PRIVATE Patient - All services available (No HMO restriction)</span>
      </div>
    )
  }

  // Compact for online consultation list
  if (compact) {
    return (
      <Badge className="bg-purple-600 text-white text-[10px] font-bold gap-1">
        <ShieldCheck className="w-3 h-3" /> {hmoUpper} - {serviceName ? (coverage?.covered ? 'COVERED' : 'NOT IN TARIFF') : 'COVERED LIST'}
      </Badge>
    )
  }

  // Full badge for prescription / lab order form
  return (
    <div className="space-y-2">
      <div className={`flex items-center justify-between p-3 rounded-xl border-2 ${coverage?.covered === false ? 'bg-red-50 border-red-200' : coverage?.covered ? 'bg-emerald-50 border-emerald-200' : 'bg-purple-50 border-purple-200'}`}>
        <div className="flex items-center gap-2">
          {loading ? <Loader2 className="w-4 h-4 animate-spin text-purple-600" /> :
            coverage?.covered === false ? <AlertTriangle className="w-4 h-4 text-red-600" /> :
            coverage?.covered ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> :
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          }
          <div>
            <p className="text-xs font-black">
              {hmoUpper} {serviceName ? `- ${serviceName}` : ''} 
              {loading ? ' Checking...' : coverage?.covered === false ? ' - NOT IN TARIFF' : coverage?.covered ? ' - COVERED' : ' - Coverage Check'}
            </p>
            <p className="text-[11px] text-slate-600">
              {coverage?.covered === false ? `${serviceName} not found in ${hmoUpper} tariff. Raise alert below.` : coverage?.covered ? `Service is covered by ${hmoUpper} (No price shown to doctor)` : `Doctor sees: COVERED or NOT COVERED only, no prices`}
            </p>
          </div>
        </div>
        <Badge className={coverage?.covered === false ? 'bg-red-600 text-white' : 'bg-purple-600 text-white'}>
          {coverage?.covered === false ? 'NOT COVERED' : 'COVERED'}
        </Badge>
      </div>

      {(coverage?.covered === false || showRaise) && serviceName && (
        <Card className="rounded-xl border-amber-200 bg-amber-50/50">
          <CardContent className="p-3 space-y-2">
            <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Raise Unavailable Service Alert for {hmoUpper}</p>
            <p className="text-[11px] text-amber-700">Service <strong>{serviceName}</strong> not in {hmoUpper} tariff. HMO Desk will review to add tariff or request pre-auth.</p>
            <Textarea placeholder={`Clinical reason why ${serviceName} is needed for ${hmoUpper} patient...`} value={raiseReason} onChange={e => setRaiseReason(e.target.value)} rows={2} className="bg-white text-xs" />
            <Button onClick={handleRaise} disabled={raising} size="sm" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs gap-2">
              {raising ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Send Alert to HMO Desk - {hmoUpper}: {serviceName}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// LIST BADGE - Use in online consultation list (small)
export function HmoListBadge({ patientHmo, hmoCoveredServices }: { patientHmo: string, hmoCoveredServices?: number }) {
  const isPrivate = !patientHmo || patientHmo === 'none' || patientHmo.toLowerCase() === 'private'
  if (isPrivate) return <Badge variant="outline" className="bg-slate-50 text-slate-600 text-[10px]">PRIVATE</Badge>
  return (
    <Badge className="bg-purple-600 text-white text-[10px] font-bold flex items-center gap-1">
      <ShieldCheck className="w-3 h-3" /> {patientHmo.toUpperCase()} • {hmoCoveredServices || 0} COVERED
    </Badge>
  )
}
