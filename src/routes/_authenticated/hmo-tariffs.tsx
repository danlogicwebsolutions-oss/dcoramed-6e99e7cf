// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo, useRef } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useHospital } from '@/hooks/use-hospital'
import { parseNhisCsv } from '@/lib/nhis-tariff'
import { pageMeta } from '@/lib/page-meta'
import { Search, Plus, RefreshCw, Shield, AlertCircle, Trash2, Upload, FileText, Check, Database, Layers, X } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/hmo-tariffs')({
  head: () => pageMeta('Hospital Tariffs', 'Manage hospital-approved NHIS and HMO service tariffs.'),
  component: UltimateHmoCatalog,
})

interface TariffItem {
  id: string
  code: string
  name: string
  category: string
  price?: number
  privatePrice?: number
  covered?: boolean
  hmo?: string
  hospital_id?: string
}

const nhisCategory = (category: string) => {
  const c = (category || '').toLowerCase().trim()
  if (c === 'pharmacy' || c === 'drugs' || c === 'drug') return 'DRUGS'
  if (c === 'lab' || c === 'laboratory') return 'LABORATORY'
  if (c === 'radiology') return 'RADIOLOGY'
  if (c === 'consultation' || c === 'consultations') return 'CONSULTATIONS'
  if (c === 'procedure' || c === 'procedures') return 'PROCEDURE'
  if (c === 'admission' || c === 'oxygen' || c === 'other' || c === '') return 'GENERAL'
  return c.toUpperCase()
}

const nhisRowToHmoTariff = (r: any, hospitalId: string) => {
  const covered = r.is_nhis_covered !== false && r.is_nhis_covered !== 'false' && r.is_nhis_covered !== 0
  const nhisPrice = Number(r.nhis_price ?? r.price ?? 0)
  const privatePrice = Number(r.private_price ?? r.nhis_price ?? r.price ?? 0)
  return {
    code: (r.code?.toString().trim().toUpperCase() || `NHIS-${Math.random().toString(36).slice(2, 10).toUpperCase()}`),
    name: (r.service_name || r.name || '').trim(),
    category: nhisCategory(r.category || 'other'),
    price: covered ? nhisPrice : privatePrice,
    hmo: 'NHIS',
    hospital_id: hospitalId,
  }
}

const nhisRowToPriceList = (r: any, hospitalId: string) => {
  const covered = r.is_nhis_covered !== false && r.is_nhis_covered !== 'false' && r.is_nhis_covered !== 0
  const rawCat = (r.category || 'other').toLowerCase().trim()
  const priceListCat = rawCat === 'drugs' || rawCat === 'drug' ? 'pharmacy' : rawCat === 'laboratory' ? 'lab' : rawCat === 'consultations' ? 'consultation' : rawCat === 'procedures' ? 'procedure' : rawCat
  return {
    code: (r.code?.toString().trim().toUpperCase() || `NHIS-${Math.random().toString(36).slice(2, 10).toUpperCase()}`),
    service_name: (r.service_name || r.name || '').trim(),
    category: priceListCat,
    nhis_price: Number(r.nhis_price ?? r.price ?? 0),
    private_price: Number(r.private_price ?? r.nhis_price ?? r.price ?? 0),
    is_nhis_covered: covered,
    requires_approval: false,
    hospital_id: hospitalId,
  }
}

// FIXED: Price parser - old code used parseFloat('₦2,500') = NaN -> 0, so uploaded prices showed as ₦0.
// This strips ₦ , spaces and quotes so 2,500 / ₦2,500 / "2,500.00" all become 2500.
const parsePriceValue = (raw: any) => {
  if (typeof raw === 'number' && !isNaN(raw)) return raw
  const s = String(raw ?? '').trim()
  if (!s) return 0
  const cleaned = s.replace(new RegExp('[^0-9.-]', 'g'), '')
  const n = parseFloat(cleaned)
  return isNaN(n) ? 0 : n
}
const formatNaira = (n: any) => `₦${Number(n || 0).toLocaleString('en-NG', { minimumFractionDigits: 0 })}`

// FIXED: CSV line parser that respects quoted commas - e.g. "Paracetamol, 500mg" stays as one field.
// Old split(',') broke names with commas and shifted price into the wrong column.
const parseCsvLine = (line: string) => {
  const out: string[] = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++ } else { inQ = !inQ }
    } else if (ch === ',' && !inQ) { out.push(cur.trim()); cur = '' } else { cur += ch }
  }
  out.push(cur.trim())
  return out.map((c) => {
    const t = c.trim()
    if (t.length >= 2 && t[0] === '"' && t[t.length - 1] === '"') return t.slice(1, -1).replace(new RegExp('""', 'g'), '"')
    if (t.length >= 2 && t[0] === "'" && t[t.length - 1] === "'") return t.slice(1, -1)
    return t
  })
}

const NIGERIAN_HMOS = [
  'AXA MANSARD',
  'HYGEIA HMO',
  'AVON HMO',
  'LEADWAY HEALTH',
  'TOTAL HEALTH TRUST (THT)',
  'RELIANCE HMO',
  'BASTION HEALTH',
  'NHIS',
  'PHB HMO',
  'REDCARE HMO',
]

function UltimateHmoCatalog() {
  const { hospital, loading: hospitalLoading } = useHospital()
  const hospitalId = hospital?.id || null
  const hospitalName = hospital?.name || 'Hospital'

  const [selectedHMO, setSelectedHMO] = useState('AVON HMO')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [items, setItems] = useState<TariffItem[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const [uploadingCsv, setUploadingCsv] = useState(false)
  const [csvNotice, setCsvNotice] = useState('')

  const [newItemName, setNewItemName] = useState('')
  const [newItemCode, setNewItemCode] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('DRUGS')
  const [newItemPrice, setNewItemPrice] = useState('')
  const [newItemPrivatePrice, setNewItemPrivatePrice] = useState('')
  const [newItemCovered, setNewItemCovered] = useState(true)

  const [allHmoSummary, setAllHmoSummary] = useState<{hmo: string, count: number, lastFile: string, lastDate: string}[]>([])
  const [loadingAll, setLoadingAll] = useState(false)
  const [replacingHmo, setReplacingHmo] = useState<string | null>(null)

  const [deleteTargetHmo, setDeleteTargetHmo] = useState<string | null>(null)
  const [deleteSingleId, setDeleteSingleId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // NEW: Add HMO names to Select HMO list - custom HMOs added by this hospital
  const [customHmos, setCustomHmos] = useState<string[]>([])
  const [newHmoName, setNewHmoName] = useState('')
  const [showAddHmo, setShowAddHmo] = useState(false)
  const [isAddingHmo, setIsAddingHmo] = useState(false)
  const tariffListRef = useRef<HTMLDivElement | null>(null)


  // FIXED: ALL HMOs including NHIS read from hmo_tariffs. No 1000 limit.
  const fetchData = async (hmoOverride?: string) => {
    const hmoToFetch = hmoOverride || selectedHMO
    if (!hospitalId) { setLoading(false); return }
    setLoading(true)
    try {
      const { data, error } = await supabase.from('hmo_tariffs').select('id,code,name,category,price,hmo,hospital_id').eq('hospital_id', hospitalId).eq('hmo', hmoToFetch).order('code', { ascending: true }).limit(10000)
      if (error) throw error
      setItems((data || []).map((d: any) => ({ ...d, price: parsePriceValue(d.price), covered: hmoToFetch === 'NHIS' ? true : d.covered })))
    } catch (e) { setItems([]) } finally { setLoading(false) }
  }

  // FIXED: Count from hmo_tariffs only, so NHIS is not double-counted
  const fetchAllHmoTariffs = async () => {
    if (!hospitalId) return
    setLoadingAll(true)
    try {
      const { data, error } = await supabase.from('hmo_tariffs').select('hmo, created_at').eq('hospital_id', hospitalId)
      if (error) throw error
      const grouped: Record<string, {count: number, lastDate: string}> = {}
      data?.forEach((row: any) => {
        const hmo = row.hmo || 'UNKNOWN'
        if (!grouped[hmo]) grouped[hmo] = { count: 0, lastDate: row.created_at }
        grouped[hmo].count++
        if (new Date(row.created_at) > new Date(grouped[hmo].lastDate)) grouped[hmo].lastDate = row.created_at
      })
      const summary = Object.entries(grouped).map(([hmo, v]) => ({ hmo, count: v.count, lastFile: `${hmo}_tariff.csv`, lastDate: v.lastDate })).sort((a,b)=> b.count - a.count)
      setAllHmoSummary(summary)
    } catch (e) {} finally { setLoadingAll(false) }
  }

  // NEW: Load custom HMO names added by this hospital - from DB (hmos + hospital_hmos) + localStorage fallback.
  // This keeps Select HMO growing as the hospital adds names, and keeps uploaded HMOs visible even if not in base list.
  const loadCustomHmos = async () => {
    if (!hospitalId) return
    const found: string[] = []
    try {
      const [g, l] = await Promise.all([
        supabase.from('hmos').select('name').eq('is_active', true).order('name'),
        supabase.from('hospital_hmos').select('name').eq('hospital_id', hospitalId).eq('is_active', true).order('name'),
      ])
      if (!g.error && g.data) g.data.forEach((r: any) => { const n = String(r.name || '').trim().toUpperCase(); if (n && !NIGERIAN_HMOS.includes(n)) found.push(n) })
      if (!l.error && l.data) l.data.forEach((r: any) => { const n = String(r.name || '').trim().toUpperCase(); if (n && !NIGERIAN_HMOS.includes(n)) found.push(n) })
    } catch {}
    try {
      const raw = localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || localStorage.getItem('dcoramed_custom_hmos') || ''
      if (raw) JSON.parse(raw).forEach((n: any) => { const v = String(n || '').trim().toUpperCase(); if (v && !NIGERIAN_HMOS.includes(v)) found.push(v) })
    } catch {}
    const deduped = Array.from(new Set(found)).sort()
    setCustomHmos(deduped)
  }

  useEffect(() => { fetchData() }, [hospitalId, selectedHMO])
  useEffect(() => { fetchAllHmoTariffs() }, [hospitalId])
  useEffect(() => { loadCustomHmos() }, [hospitalId])

  // NEW: Full Select HMO list = base + custom-added + any HMO that already has uploaded tariffs.
  // So a newly uploaded HMO instantly appears in Select HMO, exactly like the others.
  const allHmoOptions = useMemo(() => {
    const set = new Set<string>()
    NIGERIAN_HMOS.forEach((h) => set.add(h))
    customHmos.forEach((h) => set.add(h))
    allHmoSummary.forEach((s) => { if (s.hmo) set.add(String(s.hmo).toUpperCase()) })
    if (selectedHMO) set.add(String(selectedHMO).toUpperCase())
    return Array.from(set)
  }, [customHmos, allHmoSummary, selectedHMO])

  const selectedHmoSummary = useMemo(() => allHmoSummary.find((s) => s.hmo === selectedHMO), [allHmoSummary, selectedHMO])

  const openTariffForHmo = (hmo: string) => {
    setSelectedHMO(hmo)
    setSelectedCategory('ALL')
    setSearch('')
    setTimeout(() => { tariffListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 80)
  }

  // NEW: Add HMO name to Select HMO list. DO NOT OVERWRITE existing names - dedupes, saves to hospital_hmos + localStorage.
  const handleAddHmoName = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const name = newHmoName.trim().toUpperCase()
    if (!name) { alert('Type an HMO name first, e.g. CLEARLINE HMO'); return }
    if (allHmoOptions.includes(name)) { alert(`${name} is already in Select HMO`); setSelectedHMO(name); setShowAddHmo(false); setNewHmoName(''); return }
    setIsAddingHmo(true)
    try {
      if (hospitalId) {
        try { await supabase.from('hospital_hmos').insert({ hospital_id: hospitalId, name, is_active: true }) } catch {}
        try {
          const prev = JSON.parse(localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || '[]')
          const next = Array.from(new Set([...prev, name]))
          localStorage.setItem(`dcoramed_custom_hmos_${hospitalId}`, JSON.stringify(next))
        } catch {}
      }
      setCustomHmos((prev) => Array.from(new Set([...prev, name])).sort())
      setSelectedHMO(name)
      setCsvNotice(`Added ${name} to Select HMO - now upload its CSV or add tariffs`)
      setTimeout(() => setCsvNotice(''), 5000)
    } catch (err: any) { alert(`Failed: ${err.message}`) } finally { setIsAddingHmo(false); setNewHmoName(''); setShowAddHmo(false) }
  }

  const handleRemoveCustomHmo = async (name: string) => {
    if (!confirm(`Remove ${name} from Select HMO list? Its uploaded tariffs are NOT deleted - you can re-add the name anytime.`)) return
    try {
      if (hospitalId) {
        try { await supabase.from('hospital_hmos').delete().eq('hospital_id', hospitalId).eq('name', name) } catch {}
        try {
          const prev = JSON.parse(localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || '[]')
          localStorage.setItem(`dcoramed_custom_hmos_${hospitalId}`, JSON.stringify(prev.filter((n: any) => String(n).toUpperCase() !== name)))
        } catch {}
      }
      setCustomHmos((prev) => prev.filter((h) => h !== name))
      if (selectedHMO === name) setSelectedHMO('AVON HMO')
    } catch {}
  }

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.code.toLowerCase().includes(search.toLowerCase())
      const matchesCategory = selectedCategory === 'ALL' || item.category.toUpperCase() === selectedCategory.toUpperCase() || (selectedCategory === 'DRUG' && item.category.toUpperCase() === 'DRUGS') || (selectedCategory === 'CONSULTATION' && item.category.toUpperCase() === 'CONSULTATIONS')
      return matchesSearch && matchesCategory
    })
  }, [items, search, selectedCategory])

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newItemName || !newItemCode) { alert('Fill name and code'); return }
    try {
      if (selectedHMO === 'NHIS') {
        const hmoRow = nhisRowToHmoTariff({ code: newItemCode, service_name: newItemName, category: newItemCategory, nhis_price: Number(newItemPrice || 0), private_price: Number(newItemPrivatePrice || newItemPrice || 0), is_nhis_covered: newItemCovered }, hospitalId)
        const { data, error } = await supabase.from('hmo_tariffs').upsert(hmoRow, { onConflict: 'hospital_id,hmo,code' }).select().single()
        if (error) throw error
        try { await supabase.from('hospital_nhis_price_list').upsert(nhisRowToPriceList({ code: newItemCode, service_name: newItemName, category: newItemCategory, nhis_price: Number(newItemPrice || 0), private_price: Number(newItemPrivatePrice || newItemPrice || 0), is_nhis_covered: newItemCovered }, hospitalId), { onConflict: 'hospital_id,code' }) } catch {}
        setItems((prev) => [{ ...data, price: parsePriceValue((data as any).price), covered: newItemCovered }, ...prev.filter((p) => p.code !== data.code)])
      } else {
        const newItem = { code: newItemCode.toUpperCase().trim(), name: newItemName.trim(), category: newItemCategory.toUpperCase(), price: newItemPrice ? parseFloat(newItemPrice) : 0, hmo: selectedHMO, hospital_id: hospitalId }
        const { data, error } = await supabase.from('hmo_tariffs').upsert(newItem, { onConflict: 'hospital_id,hmo,code' }).select().single()
        if (error) throw error
        setItems((prev) => [{ ...(data as any), price: parsePriceValue((data as any).price) }, ...prev.filter((p) => p.code !== data.code)])
      }
      setIsModalOpen(false); setNewItemName(''); setNewItemCode(''); setNewItemPrice(''); setNewItemPrivatePrice(''); setNewItemCovered(true)
      setCsvNotice(`Saved ${newItemName} to ${selectedHMO}`)
      setTimeout(() => setCsvNotice(''), 4000)
      void fetchAllHmoTariffs()
    } catch (err: any) { alert(`Failed: ${err.message}`) }
  }


  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const currentHospitalId = hospitalId
    if (!currentHospitalId) { alert('Hospital access is required'); return }
    setUploadingCsv(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        if (selectedHMO === 'NHIS') {
          const parsed = parseNhisCsv(text);
          if (parsed.errors.length) throw new Error(parsed.errors.slice(0, 5).join('\n'));
          const rows = parsed.rows.map((r: any) => nhisRowToHmoTariff(r, currentHospitalId));
          let allData: any[] = [];
          for (let i = 0; i < rows.length; i += 50) {
            const batch = rows.slice(i, i + 50);
            const { data, error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select();
            if (error) throw error; if (data) allData = [...allData, ...data];
          }
          try {
            const legacyRows = parsed.rows.map((r: any) => nhisRowToPriceList(r, currentHospitalId));
            for (let i = 0; i < legacyRows.length; i += 50) {
              await supabase.from('hospital_nhis_price_list').upsert(legacyRows.slice(i, i + 50), { onConflict: 'hospital_id,code' });
            }
          } catch {}
          // FIXED: Re-fetch so uploaded NHIS shows exactly like other HMOs - full list with prices + delete, not only the batch.
          await fetchData()
          setCsvNotice(`Success! Imported ${rows.length} NHIS tariffs.`);
          void fetchAllHmoTariffs();
          setUploadingCsv(false); setTimeout(() => setCsvNotice(''), 7000); e.target.value = ''; return;
        }
        // --- HMO: DO NOT OVERWRITE - upsert merges, old tariffs stay unless same code is re-uploaded ---
        const lines = text.split('\n')
        const rawTariffs: any[] = []
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim(); if (!line) continue
          const cols = parseCsvLine(line)
          if (cols.length >= 2) {
            const code = (cols[0] || `CODE-${i}`).toUpperCase().trim(); if (!code) continue
            rawTariffs.push({ code, name: cols[1] || cols[0], category: (cols[2] || 'GENERAL').toUpperCase().trim(), price: parsePriceValue(cols[3]), hmo: selectedHMO, hospital_id: currentHospitalId })
          }
        }
        const dedupedMap = new Map<string, any>(); rawTariffs.forEach(t => dedupedMap.set(t.code, t))
        const finalTariffs = Array.from(dedupedMap.values())
        if (finalTariffs.length === 0) { alert('No valid rows'); setUploadingCsv(false); e.target.value=''; return }
        for (let i = 0; i < finalTariffs.length; i += 50) {
          const batch = finalTariffs.slice(i, i + 50)
          const { error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select()
          if (error) throw error
        }
        // FIXED: Re-fetch full list for this HMO so prices + delete buttons show exactly like other HMOs.
        await fetchData()
        setCsvNotice(`Success! Imported ${finalTariffs.length} tariffs for ${selectedHMO} - old tariffs kept, same codes updated.`)
        void fetchAllHmoTariffs()
      } catch (err: any) { alert(`Failed: ${err.message}`) } finally { setUploadingCsv(false); setTimeout(() => setCsvNotice(''), 7000); e.target.value = '' }
    }
    reader.readAsText(file)
  }

  // FIXED: DO NOT OVERWRITE - old version did delete().eq(hmo) then insert, wiping the whole HMO tariff.
  // Now it upserts / merges: new rows added, same codes updated, everything else kept. Patients never disconnect.
  const handleCsvUploadForHmo = async (targetHmo: string, file: File) => {
    if (!file || !targetHmo) return
    setReplacingHmo(targetHmo); const currentHospitalId = hospitalId
    if (!currentHospitalId) { alert('Hospital access is required'); setReplacingHmo(null); return }
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        if (targetHmo === 'NHIS') {
          const parsed = parseNhisCsv(text)
          if (parsed.errors.length) throw new Error(parsed.errors.slice(0, 5).join('\n'))
          const rows = parsed.rows.map((r: any) => nhisRowToHmoTariff(r, currentHospitalId))
          for (let i = 0; i < rows.length; i += 50) {
            const batch = rows.slice(i, i + 50)
            const { error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' })
            if (error) throw error
          }
          try {
            const legacyRows = parsed.rows.map((r: any) => nhisRowToPriceList(r, currentHospitalId))
            for (let i = 0; i < legacyRows.length; i += 50) {
              await supabase.from('hospital_nhis_price_list').upsert(legacyRows.slice(i, i + 50), { onConflict: 'hospital_id,code' })
            }
          } catch {}
          setCsvNotice(`Updated NHIS tariff - ${rows.length} services - old tariffs kept`)
          setSelectedHMO('NHIS')
          await fetchData('NHIS')
          void fetchAllHmoTariffs()
          return
        }
        const lines = text.split('\n'); const rawTariffs: any[] = []
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim(); if (!line) continue
          const cols = parseCsvLine(line)
          if (cols.length >= 2) { const code = (cols[0] || `CODE-${i}`).toUpperCase().trim(); if (!code) continue; rawTariffs.push({ code, name: cols[1] || cols[0], category: (cols[2] || 'GENERAL').toUpperCase().trim(), price: parsePriceValue(cols[3]), hmo: targetHmo, hospital_id: currentHospitalId }) }
        }
        const dedupedMap = new Map<string, any>(); rawTariffs.forEach(t => dedupedMap.set(t.code, t)); const finalTariffs = Array.from(dedupedMap.values())
        if (finalTariffs.length === 0) { alert('No valid rows'); setReplacingHmo(null); return }
        // NO delete here - merge only.
        for (let i = 0; i < finalTariffs.length; i += 50) {
          const batch = finalTariffs.slice(i, i + 50)
          const { error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select()
          if (error) throw error
        }
        setCsvNotice(`Added / updated ${targetHmo} tariff - ${finalTariffs.length} services - old tariffs kept`)
        // FIXED: Switch to the uploaded HMO so its prices + delete buttons show immediately, like other HMOs.
        setSelectedHMO(targetHmo)
        await fetchData(targetHmo)
        void fetchAllHmoTariffs()
      } catch (err: any) { alert(`Failed: ${err.message}`) } finally { setReplacingHmo(null) }
    }
    reader.readAsText(file)
  }

  const confirmDeleteSingle = async () => {
    if (!deleteSingleId) return
    setIsDeleting(true)
    const { error } = await supabase.from('hmo_tariffs').delete().eq('id', deleteSingleId).eq('hospital_id', hospitalId)
    if (!error) { setItems((prev) => prev.filter((i) => i.id !== deleteSingleId)); void fetchAllHmoTariffs(); setCsvNotice('Tariff deleted') }
    setIsDeleting(false); setDeleteSingleId(null)
  }

  const confirmDeleteHmoTariffs = async () => {
    if (!deleteTargetHmo) return
    setIsDeleting(true)
    try {
      const { error } = await supabase.from('hmo_tariffs').delete().eq('hospital_id', hospitalId).eq('hmo', deleteTargetHmo)
      if (error) throw error
      setCsvNotice(`Deleted all ${deleteTargetHmo} tariffs - upload new CSV to reconnect prices`)
      if (deleteTargetHmo === selectedHMO) setItems([])
      void fetchAllHmoTariffs()
    } catch (err: any) { setCsvNotice(`Delete failed: ${err.message}`) } finally { setIsDeleting(false); setDeleteTargetHmo(null) }
  }


  if (hospitalLoading) {
    return <div className="min-h-screen -m-6 p-6 flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50"><div className="flex flex-col items-center gap-3 text-slate-600 text-sm"><div className="h-8 w-8 rounded-full border-4 border-[#0056D2] border-t-transparent animate-spin" />Loading hospital…</div></div>
  }

  if (!hospitalId) {
    return <div className="min-h-screen -m-6 p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50"><p className="rounded-xl border bg-white p-6 text-sm text-slate-700">Hospital access is required to manage tariffs.</p></div>
  }

  return (
    <div className="relative min-h-screen -m-6 p-4 sm:p-6 space-y-5 overflow-hidden bg-gradient-to-br from-[#dbeafe] via-[#eef2ff] to-[#ccfbf1]">
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-teal-300/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35]" style={{ backgroundImage: 'radial-gradient(#0056D2 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
      <div className="relative z-10 space-y-5">
      <div className="bg-gradient-to-r from-[#0056D2] via-[#0a6cff] to-[#00A69C] text-white rounded-3xl p-5 sm:p-6 shadow-lg shadow-blue-900/20 border border-white/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1"><Shield className="w-4 h-4" /> {hospitalName} • Financial Operations</div>
            <h1 className="font-extrabold text-2xl tracking-tight">🏥 HMO Tariffs & Pricing Matrix</h1>
            <p className="text-xs mt-1 text-blue-50">Active: <span className="font-mono bg-white/20 px-2 py-0.5 rounded text-white">{hospitalName} ({hospitalId.slice(0,8)})</span> - Prices auto-applied to all {selectedHMO} patients</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setIsTemplateModalOpen(true)} className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-white/25 flex items-center gap-1.5"><FileText className="w-4 h-4" /> CSV Guide</button>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" id="hmo-csv-input" />
            <label htmlFor="hmo-csv-input" className="bg-white text-[#0056D2] px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow select-none"><Upload className="w-4 h-4" /> {uploadingCsv ? 'Uploading...' : `Upload CSV (${selectedHMO})`}</label>
            <button onClick={fetchData} className="bg-white/15 hover:bg-white/25 text-white p-2.5 rounded-xl transition border border-white/25 flex items-center gap-2 text-xs font-bold"><RefreshCw className="w-4 h-4" /> Sync</button>
            <button onClick={() => setIsModalOpen(true)} className="bg-white text-[#0056D2] hover:bg-blue-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow"><Plus className="w-4 h-4" /> Add Tariff</button>
          </div>
        </div>
        {csvNotice && <div className="mt-4 bg-white/15 border border-white/30 text-white p-3 rounded-xl text-xs font-bold flex items-center gap-2"><Check className="w-4 h-4 text-emerald-200" /> {csvNotice}</div>}
        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Select HMO - All Patients Use This</label><select value={selectedHMO} onChange={(e) => setSelectedHMO(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none">{allHmoOptions.map((hmo) => (<option key={hmo} value={hmo}>{hmo}{customHmos.includes(hmo) ? ' • Added by hospital' : ''}</option>))}</select>
            <button type="button" onClick={() => setShowAddHmo((v) => !v)} className="mt-1.5 text-[11px] font-bold text-white underline underline-offset-2 decoration-white/60 hover:text-blue-100">+ Add HMO name to this list</button>
          </div>
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Category</label><select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none"><option value="ALL">ALL CATEGORIES</option><option value="DRUGS">DRUGS</option><option value="CONSULTATIONS">CONSULTATIONS</option><option value="LABORATORY">LABORATORY</option><option value="RADIOLOGY">RADIOLOGY</option><option value="PROCEDURE">PROCEDURES</option></select></div>
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Search</label><div className="relative"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or code..." className="w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner" /><Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" /></div></div>
        </div>
        {showAddHmo && (
          <form onSubmit={handleAddHmoName} className="mt-3 rounded-2xl bg-white p-3 shadow flex flex-col gap-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input value={newHmoName} onChange={(e) => setNewHmoName(e.target.value)} placeholder="Type new HMO name, e.g. CLEARLINE HMO" className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold focus:outline-none focus:border-[#0056D2]" />
              <button type="submit" disabled={isAddingHmo} className="bg-[#0056D2] hover:bg-[#0046b0] text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap"><Plus className="w-4 h-4" /> {isAddingHmo ? 'Adding...' : 'Add HMO Name'}</button>
              <button type="button" onClick={() => { setShowAddHmo(false); setNewHmoName('') }} className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100">Cancel</button>
            </div>
            <p className="text-[11px] text-slate-500">New name goes straight into Select HMO above. It is saved for this hospital only - old HMOs are never removed. After adding, upload that HMO CSV or add its tariffs.</p>
            {customHmos.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {customHmos.map((h) => (
                  <span key={h} className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-[#0056D2] text-[11px] font-bold px-2.5 py-1 rounded-full">{h}<button type="button" onClick={() => handleRemoveCustomHmo(h)} title={`Remove ${h} from list (tariffs kept)`} className="text-slate-400 hover:text-rose-600 font-black">×</button></span>
                ))}
              </div>
            )}
          </form>
        )}
      </div>


      <div className="bg-white/95 backdrop-blur rounded-2xl border border-amber-200 shadow-sm px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2 shrink-0"><Database className="w-4 h-4 text-amber-600" /><Layers className="w-4 h-4 text-amber-500" /> All Uploaded HMO Tariff CSVs ({allHmoSummary.length} HMOs) - Manage Without Disconnecting Patients</span>
          <span className="text-[11px] font-semibold text-slate-500">{allHmoSummary.reduce((s,x)=>s+x.count,0)} total services</span>
          <button onClick={()=>void fetchAllHmoTariffs()} title="Refresh uploaded list" className="bg-amber-100 hover:bg-amber-200 text-amber-800 p-1.5 rounded-lg"><RefreshCw className="w-3.5 h-3.5" /></button>
          <span className="text-[11px] text-slate-400 hidden sm:inline">Tap a name to open its tariff page ↓</span>
        </div>
        {loadingAll ? (<div className="py-2 text-xs text-slate-400">Loading all tariffs...</div>) : allHmoSummary.length === 0 ? (<p className="py-1 text-xs text-slate-500">No HMO tariffs uploaded yet - upload a CSV for the selected HMO above, it will appear here as a clickable name.</p>) : (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {allHmoSummary.map((entry) => {
              const isActive = entry.hmo === selectedHMO
              return (
                <span key={entry.hmo} className={`inline-flex items-center rounded-full border-2 overflow-hidden ${isActive ? 'border-[#0056D2] bg-[#0056D2] text-white shadow' : 'border-slate-200 bg-white text-slate-800 hover:border-[#0056D2]/50 hover:bg-blue-50'}`}>
                  <button type="button" onClick={() => openTariffForHmo(entry.hmo)} title={`Open ${entry.hmo} tariff page - ${entry.count} services`} className="px-3 py-1.5 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5">
                    {entry.hmo}
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/25 text-white' : 'bg-blue-50 text-[#0056D2]'}`}>{entry.count}</span>
                  </button>
                  <button type="button" onClick={() => setDeleteTargetHmo(entry.hmo)} title={`Delete all ${entry.hmo} tariffs`} className={`px-1.5 py-1.5 text-[11px] font-bold ${isActive ? 'text-white/70 hover:text-white' : 'text-slate-300 hover:text-rose-600'}`}>×</button>
                </span>
              )
            })}
          </div>
        )}
        <p className="mt-1.5 text-[11px] text-slate-400">One line, no boxes - click a name to open that HMO tariff with prices + delete. Re-upload never overwrites: new rows are added, same codes updated, patients stay connected.</p>
      </div>

      <div ref={tariffListRef} className="bg-white/95 backdrop-blur rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4 scroll-mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>{hospitalName} • {selectedHMO}</div>
            <p className="text-[11px] text-slate-500 mt-1">{selectedHmoSummary ? `${selectedHmoSummary.count} services • Last upload: ${new Date(selectedHmoSummary.lastDate).toLocaleDateString()} • Connected - ${selectedHMO} patients use these prices immediately` : 'No tariffs yet for this HMO - upload a CSV or add a tariff below.'}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500">Found {filteredItems.length} Records</span>
            <label className="cursor-pointer"><input type="file" accept=".csv" className="hidden" onChange={(e)=>{ const f = e.target.files?.[0]; if (f) void handleCsvUploadForHmo(selectedHMO, f); e.target.value='' }} /><span className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl border cursor-pointer ${replacingHmo===selectedHMO ? 'bg-amber-200 text-amber-900' : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'}`}><Upload className="w-3.5 h-3.5" /> {replacingHmo===selectedHMO ? 'Uploading...' : `Upload New CSV (${selectedHMO})`}</span></label>
            <button type="button" onClick={()=> setDeleteTargetHmo(selectedHMO)} className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"><Trash2 className="w-3.5 h-3.5" /> Delete All {selectedHMO}</button>
          </div>
        </div>
        {loading ? (<div className="p-10 text-center text-slate-400 text-xs">Loading...</div>) : filteredItems.length === 0 ? (<div className="p-10 text-center space-y-3"><AlertCircle className="w-8 h-8 text-slate-300 mx-auto" /><p className="text-xs font-bold text-slate-600">No tariffs for {selectedHMO}</p><p className="text-[11px] text-slate-400">Upload a CSV for {selectedHMO} above - it will show here with prices + delete, just like the other HMOs.</p></div>) : (
          <div className="divide-y divide-slate-100">{filteredItems.map((item) => (<div key={item.id} className="py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between gap-3 text-xs"><div className="space-y-1 min-w-0"><div className="font-bold text-slate-900 flex items-center gap-2 flex-wrap">{item.name}<span className="bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded">{item.code}</span></div><div className="text-[10px] text-slate-400 font-semibold uppercase">Category: {item.category}</div></div><div className="flex items-center gap-3 shrink-0"><div className="text-right"><div className="font-extrabold text-slate-900 text-sm">{formatNaira(item.price)}</div><span className="bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-0.5 rounded-full">{selectedHMO === 'NHIS' ? item.covered ? 'COVERED · PATIENT 10%' : 'NOT COVERED · PRIVATE PRICE' : `${selectedHMO} APPROVED`}</span></div><button type="button" onClick={() => setDeleteSingleId(item.id)} title={`Delete ${item.name}`} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold"><Trash2 className="w-3.5 h-3.5" /> Delete</button></div></div>))}</div>
        )}
      </div>


      {deleteTargetHmo && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a2e26] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/10">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-white text-base">Delete ALL tariffs for {deleteTargetHmo}?</h3>
              <button onClick={()=> setDeleteTargetHmo(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5"/></button>
            </div>
            <p className="text-sm text-white/70 mb-6">This will remove {allHmoSummary.find(s=>s.hmo===deleteTargetHmo)?.count || items.length} services. Patients will stay with HMO {deleteTargetHmo} but need new tariff upload. Continue?</p>
            <div className="flex justify-end gap-3">
              <button type="button" disabled={isDeleting} onClick={()=> setDeleteTargetHmo(null)} className="px-5 py-2.5 rounded-full bg-white/10 text-white text-sm font-bold hover:bg-white/20">Cancel</button>
              <button type="button" disabled={isDeleting} onClick={confirmDeleteHmoTariffs} className="px-6 py-2.5 rounded-full bg-white text-black text-sm font-bold hover:bg-gray-100 flex items-center gap-2">
                {isDeleting && <RefreshCw className="w-4 h-4 animate-spin"/>} {isDeleting ? 'Deleting...' : 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteSingleId && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <h3 className="font-bold text-slate-900 mb-2">Delete this tariff?</h3>
            <p className="text-xs text-slate-500 mb-6">Cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button type="button" disabled={isDeleting} onClick={()=> setDeleteSingleId(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">Cancel</button>
              <button type="button" disabled={isDeleting} onClick={confirmDeleteSingle} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-2">{isDeleting && <RefreshCw className="w-3 h-3 animate-spin"/>} Delete</button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4"><h3 className="font-bold text-base text-slate-900">Add Tariff for {selectedHMO}</h3><form onSubmit={handleAddItem} className="space-y-3">
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Name</label><input required value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="e.g. Artemether Injection" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Code</label><input required value={newItemCode} onChange={(e) => setNewItemCode(e.target.value)} placeholder="e.g. DRG-102" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label><select value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"><option value="DRUGS">DRUGS</option><option value="CONSULTATIONS">CONSULTATIONS</option><option value="LABORATORY">LABORATORY</option><option value="RADIOLOGY">RADIOLOGY</option><option value="PROCEDURE">PROCEDURE</option><option value="GENERAL">GENERAL</option></select></div>
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{selectedHMO === 'NHIS' ? 'NHIS Rate (₦)' : 'Rate (₦)'}</label><input required min="0" step="0.01" type="number" value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} placeholder="2500" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
        {selectedHMO === 'NHIS' && <><div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Private Rate if Uncovered (₦)</label><input required min="0" step="0.01" type="number" value={newItemPrivatePrice} onChange={(e) => setNewItemPrivatePrice(e.target.value)} placeholder="5000" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div><label className="flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={newItemCovered} onChange={(e) => setNewItemCovered(e.target.checked)} />NHIS covered — patient pays 10%</label></>}
        <div className="flex justify-end gap-2 pt-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-500 text-xs font-bold hover:bg-slate-100 rounded-xl">Cancel</button><button type="submit" className="px-4 py-2 bg-[#00A69C] text-white text-xs font-bold rounded-xl hover:bg-[#00A69C]">Save</button></div>
      </form></div></div>}
      {isTemplateModalOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4"><h3 className="font-bold">{selectedHMO} CSV Format</h3>{selectedHMO === 'NHIS' ? <><div className="bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs overflow-x-auto">Code,Service Name,Category,NHIS Price,Private Price,Covered,Dosage Form,Strengths,Presentation<br/>DRG001,Paracetamol,pharmacy,750,750,true,Tablet,500mg,10 tablets<br/>LAB001,FBC,lab,500,3000,true,,,<br/>LAB002,Special test,lab,0,8000,false,,,</div><p className="text-xs text-slate-600">Covered items charge the patient 10% of the NHIS price. Uncovered items charge the full private price. The previous Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%) format also works; use 10 for covered and 0 for uncovered.</p></> : <div className="bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs">code,name,category,price<br/>DRG001,Paracetamol,DRUG,500<br/>LAB001,FBC,LABORATORY,2000</div>}<p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 font-bold">Upload never overwrites: new rows are added, same codes are updated, old tariffs stay. Use Delete All only if you really want to wipe that HMO tariff.</p><button onClick={() => setIsTemplateModalOpen(false)} className="w-full bg-slate-900 text-white py-2 rounded text-xs font-bold">Close</button></div></div>}
      </div>
    </div>
  )
}
