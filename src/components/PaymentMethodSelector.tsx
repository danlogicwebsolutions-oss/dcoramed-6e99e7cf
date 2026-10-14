import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export const PAYMENT_METHODS = [
  { value: 'wallet', label: 'Wallet', desc: 'Deduct from wallet', color: 'text-emerald-600' },
  { value: 'counter', label: 'Counter / Cash', desc: 'Pay at counter', color: 'text-amber-600' },
  { value: 'hmo', label: 'HMO / Insurance', desc: 'NHIS / Private HMO', color: 'text-blue-600' },
  { value: 'transfer', label: 'Bank Transfer', desc: 'Direct transfer', color: 'text-slate-600' },
]

export const HMO_PROVIDERS = ["NHIS","Hygeia","Avon HMO","Leadway","Reliance","Other"]

export function PaymentMethodSelector({ value, provider, onChange, onProviderChange, balance }: { value: string; provider: string; onChange: (v: string) => void; onProviderChange: (v: string) => void; balance?: number }) {
  return (
    <div className="space-y-3 p-4 border rounded-lg bg-card">
      <label className="text-sm font-medium">How will patient pay? *</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue placeholder="Select payment method" /></SelectTrigger>
        <SelectContent>
          {PAYMENT_METHODS.map(m => (
            <SelectItem key={m.value} value={m.value}>
              <span className={m.color}>{m.label}</span> - {m.desc}
              {m.value === 'wallet' && balance !== undefined ? ` (₦${balance.toLocaleString()})` : ''}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {value === 'wallet' && balance !== undefined && balance < 5000 && (
        <p className="text-xs text-red-500 font-medium">⚠️ Low wallet balance: ₦{balance.toLocaleString()}</p>
      )}

      {value === 'hmo' && (
        <Select value={provider} onValueChange={onProviderChange}>
          <SelectTrigger className="mt-2"><SelectValue placeholder="Select HMO Provider" /></SelectTrigger>
          <SelectContent>
            {HMO_PROVIDERS.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
    </div>
  )
}
