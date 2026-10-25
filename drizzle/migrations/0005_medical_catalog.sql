import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

type MasterItem = {
  id: string
  code: string
  name: string
  category: 'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG'
  dose_form: string | null
  strength: string | null
}

type HospitalItem = {
  master_item_id: string
  price: number
  is_active: boolean
}

export default function MedicalCatalog({ hospitalId }: { hospitalId: string }) {
  const [items, setItems] = useState<MasterItem[]>([])
  const [hospitalItems, setHospitalItems] = useState<Record<string, HospitalItem>>({})
  const [search, setSearch] = useState("")
  const [tab, setTab] = useState<'DIAGNOSIS'|'PROCEDURE'|'IMAGING'|'LAB'|'DRUG'>('DRUG')

  useEffect(() => {
    const load = async () => {
      const { data: master } = await supabase
        .from('master_medical_items')
        .select('id,code,name,category,dose_form,strength')
        .eq('category', tab)
        .order('name')
        .limit(2000)
      
      const { data: hosp } = await supabase
        .from('hospital_catalog_items')
        .select('master_item_id,price,is_active')
        .eq('hospital_id', hospitalId)

      if (master) setItems(master as any)
      if (hosp) {
        const map: any = {}
        hosp.forEach((h: any) => map[h.master_item_id] = h)
        setHospitalItems(map)
      }
    }
    load()
  }, [hospitalId, tab])

  const filtered = items.filter(i => {
    const q = search.toLowerCase()
    return !q || 
      i.name.toLowerCase().includes(q) ||
      i.code.toLowerCase().includes(q) ||
      (i.dose_form && i.dose_form.toLowerCase().includes(q)) ||
      (i.strength && i.strength.toLowerCase().includes(q))
  })

  const upsertPrice = async (masterId: string, price: number) => {
    await supabase.from('hospital_catalog_items').upsert({
      hospital_id: hospitalId,
      master_item_id: masterId,
      category: tab,
      price,
      is_active: true
    }, { onConflict: 'hospital_id,master_item_id' })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {['DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'].map((c:any) => (
          <Button key={c} variant={tab===c ? 'default' : 'outline'} size="sm" onClick={()=>setTab(c)}>{c}</Button>
        ))}
      </div>

      <Input placeholder="Filter this list... Search name, code, 500mg, 2mls, Tablet..." value={search} onChange={e=>setSearch(e.target.value)} className="max-w-md" />

      <div className="border rounded-lg divide-y max-h-[70vh] overflow-auto">
        {filtered.map(item => {
          const hi = hospitalItems[item.id]
          return (
            <div key={item.id} className="flex items-center justify-between p-3 hover:bg-muted/50">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{item.name}</span>
                  {item.dose_form && <Badge variant="outline" className="text-[10px] h-5">{item.dose_form}</Badge>}
                  {item.strength && <Badge className="text-[10px] h-5 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">{item.strength}</Badge>}
                </div>
                <span className="text-[11px] text-muted-foreground">{item.code} • {item.category}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs">₦</span>
                <Input
                  type="number"
                  className="w-24 h-8 text-sm"
                  placeholder="Price"
                  defaultValue={hi?.price || ''}
                  onBlur={e => upsertPrice(item.id, parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
          )
        })}
        {filtered.length===0 && <div className="p-8 text-center text-sm text-muted-foreground">No items found</div>}
      </div>

      <div className="text-xs text-muted-foreground">{filtered.length} items • {tab}</div>
    </div>
  )
}
