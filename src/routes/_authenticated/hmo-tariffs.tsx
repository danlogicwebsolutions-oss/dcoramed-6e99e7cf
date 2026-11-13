// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from 'react'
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

// FIXED: Doctor-compatible categories. Was DRUG/CONSULTATION (singular) - doctor looks for DRUGS/CONSULTATIONS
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

// FIXED: Map a parsed NHIS CSV row -> hmo_tariffs row (single source of truth for doctor)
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

// For dual-write: keep hospital_nhis_price_list in sync for pharmacy vetting / claims that still read it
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

  // FIXED: ALL HMOs including NHIS read from hmo_tariffs. No 1000 limit.
  const fetchData = async () => {
    if (!hospitalId) { setLoading(false); return }
    setLoading(true)
    try {
      const { data, error } = await supabase.from('hmo_tariffs').select('id,code,name,category,price,hmo,hospital_id').eq('hospital_id', hospitalId).eq('hmo', selectedHMO).order('code', { ascending: true }).limit(10000)
      if (error) throw error
      setItems((data || []).map((d: any) => ({ ...d, covered: selectedHMO === 'NHIS' ? true : d.covered })))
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

  useEffect(() => { fetchData() }, [hospitalId, selectedHMO])
  useEffect(() => { fetchAllHmoTariffs() }, [hospitalId])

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
        // FIXED: Write to hmo_tariffs (doctor reads this) + keep price_list in sync
        const hmoRow = nhisRowToHmoTariff({ code: newItemCode, service_name: newItemName, category: newItemCategory, nhis_price: Number(newItemPrice || 0), private_price: Number(newItemPrivatePrice || newItemPrice || 0), is_nhis_covered: newItemCovered }, hospitalId)
        const { data, error } = await supabase.from('hmo_tariffs').upsert(hmoRow, { onConflict: 'hospital_id,hmo,code' }).select().single()
        if (error) throw error
        // Best-effort sync to legacy table, do not fail the save if it errors
        try { await supabase.from('hospital_nhis_price_list').upsert(nhisRowToPriceList({ code: newItemCode, service_name: newItemName, category: newItemCategory, nhis_price: Number(newItemPrice || 0), private_price: Number(newItemPrivatePrice || newItemPrice || 0), is_nhis_covered: newItemCovered }, hospitalId), { onConflict: 'hospital_id,code' }) } catch {}
        setItems((prev) => [{ ...data, covered: newItemCovered }, ...prev.filter((p) => p.code !== data.code)])
      } else {
        const newItem = { code: newItemCode.toUpperCase().trim(), name: newItemName.trim(), category: newItemCategory.toUpperCase(), price: newItemPrice ? parseFloat(newItemPrice) : 0, hmo: selectedHMO, hospital_id: hospitalId }
        const { data, error } = await supabase.from('hmo_tariffs').upsert(newItem, { onConflict: 'hospital_id,hmo,code' }).select().single()
        if (error) throw error
        setItems((prev) => [data, ...prev.filter((p) => p.code !== data.code)])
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
        // FIXED NHIS: Save to hmo_tariffs, doctor sees it instantly. No manual SQL.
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
          // Best-effort sync to legacy price_list for vetting/claims
          try {
            const legacyRows = parsed.rows.map((r: any) => nhisRowToPriceList(r, currentHospitalId));
            for (let i = 0; i < legacyRows.length; i += 50) {
              await supabase.from('hospital_nhis_price_list').upsert(legacyRows.slice(i, i + 50), { onConflict: 'hospital_id,code' });
            }
          } catch {}
          setItems(allData.map((d: any) => ({ ...d, covered: true })));
          setCsvNotice(`Success! Imported ${rows.length} NHIS tariffs.`);
          void fetchAllHmoTariffs();
          setUploadingCsv(false); setTimeout(() => setCsvNotice(''), 7000); e.target.value = ''; return;
        }
        // --- HMO below unchanged ---
        const lines = text.split('\n')
        const rawTariffs: any[] = []
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim(); if (!line) continue
          const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''))
          if (cols.length >= 2) {
            const code = (cols[0] || `CODE-${i}`).toUpperCase().trim(); if (!code) continue
            rawTariffs.push({ code, name: cols[1] || cols[0], category: (cols[2] || 'GENERAL').toUpperCase().trim(), price: parseFloat(cols[3]) || 0, hmo: selectedHMO, hospital_id: currentHospitalId })
          }
        }
        const dedupedMap = new Map<string, any>(); rawTariffs.forEach(t => dedupedMap.set(t.code, t))
        const finalTariffs = Array.from(dedupedMap.values())
        if (finalTariffs.length === 0) { alert('No valid rows'); setUploadingCsv(false); e.target.value=''; return }
        let allData: any[] = []; const batchSize = 50
        for (let i = 0; i < finalTariffs.length; i += batchSize) {
          const batch = finalTariffs.slice(i, i + batchSize)
          const { data, error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select()
          if (error) throw error; if (data) allData = [...allData, ...data]
        }
        setItems((prev) => { const merged = [...allData]; prev.forEach((p) => { if (!finalTariffs.find((n) => n.code === p.code)) merged.push(p) }); return merged })
        setCsvNotice(`Success! Imported ${finalTariffs.length} tariffs for ${selectedHMO}.`)
        void fetchAllHmoTariffs()
      } catch (err: any) { alert(`Failed: ${err.message}`) } finally { setUploadingCsv(false); setTimeout(() => setCsvNotice(''), 7000); e.target.value = '' }
    }
    reader.readAsText(file)
  }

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
          setCsvNotice(`Updated NHIS tariff - ${rows.length} services`)
          if (selectedHMO === 'NHIS') await fetchData()
          void fetchAllHmoTariffs()
          return
        }
        const lines = text.split('\n'); const rawTariffs: any[] = []
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim(); if (!line) continue
          const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''))
          if (cols.length >= 2) { const code = (cols[0] || `CODE-${i}`).toUpperCase().trim(); if (!code) continue; rawTariffs.push({ code, name: cols[1] || cols[0], category: (cols[2] || 'GENERAL').toUpperCase().trim(), price: parseFloat(cols[3]) || 0, hmo: targetHmo, hospital_id: currentHospitalId }) }
        }
        const dedupedMap = new Map<string, any>(); rawTariffs.forEach(t => dedupedMap.set(t.code, t)); const finalTariffs = Array.from(dedupedMap.values())
        if (finalTariffs.length === 0) { alert('No valid rows'); setReplacingHmo(null); return }
        await supabase.from('hmo_tariffs').delete().eq('hospital_id', currentHospitalId).eq('hmo', targetHmo)
        let allData: any[] = []; const batchSize = 50
        for (let i = 0; i < finalTariffs.length; i += batchSize) {
          const batch = finalTariffs.slice(i, i + batchSize)
          const { data, error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select()
          if (error) throw error; if (data) allData = [...allData, ...data]
        }
        setCsvNotice(`Replaced ${targetHmo} tariff - ${finalTariffs.length} services`)
        if (targetHmo === selectedHMO) setItems(allData)
        void fetchAllHmoTariffs()
      } catch (err: any) { alert(`Failed: ${err.message}`) } finally { setReplacingHmo(null) }
    }
    reader.readAsText(file)
  }

  // FIXED: Delete from hmo_tariffs for ALL HMOs including NHIS
  const confirmDeleteSingle = async () => {
    if (!deleteSingleId) return
    setIsDeleting(true)
    const { error } = await supabase.from('hmo_tariffs').delete().eq('id', deleteSingleId).eq('hospital_id', hospitalId)
    if (!error) { setItems((prev) => prev.filter((i) => i.id !== deleteSingleId)); void fetchAllHmoTariffs(); setCsvNotice('Tariff deleted') }
    setIsDeleting(false); setDeleteSingleId(null)
  }

  // FIXED: Allow deleting NHIS too (was blocked before)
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
    return <div className="p-6 bg-[#f6f8fb] min-h-screen -m-6 flex items-center justify-center"><div className="flex flex-col items-center gap-3 text-slate-600 text-sm"><div className="h-8 w-8 rounded-full border-4 border-[#0056D2] border-t-transparent animate-spin" />Loading hospital…</div></div>
  }

  if (!hospitalId) {
    return <div className="p-6 bg-[#f6f8fb] min-h-screen -m-6"><p className="rounded-xl border bg-white p-6 text-sm text-slate-700">Hospital access is required to manage tariffs.</p></div>
  }

  return (
    <div className="p-6 bg-[#f6f8fb] min-h-screen -m-6 space-y-6">
      <div className="bg-[#0056D2] text-white rounded-2xl p-6 shadow-sm border border-[#0056D2]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-1"><Shield className="w-4 h-4" /> {hospitalName} • Financial Operations</div>
            <h1 className="font-extrabold text-2xl tracking-tight">🏥 HMO Tariffs & Pricing Matrix</h1>
            <p className="text-xs mt-1 text-blue-50">Active: <span className="font-mono bg-[#0056D2] px-2 py-0.5 rounded text-white">{hospitalName} ({hospitalId.slice(0,8)})</span> - Prices auto-applied to all {selectedHMO} patients</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setIsTemplateModalOpen(true)} className="bg-[#0056D2] hover:bg-[#0056D2] text-blue-50 px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-[#0056D2] flex items-center gap-1.5"><FileText className="w-4 h-4" /> CSV Guide</button>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" id="hmo-csv-input" />
            <label htmlFor="hmo-csv-input" className="bg-blue-600 hover:bg-[#0056D2] text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm select-none"><Upload className="w-4 h-4" /> {uploadingCsv ? 'Uploading...' : `Upload CSV (${selectedHMO})`}</label>
            <button onClick={fetchData} className="bg-[#0056D2] hover:bg-[#0056D2] text-white p-2.5 rounded-xl transition border border-blue-600 flex items-center gap-2 text-xs font-bold"><RefreshCw className="w-4 h-4" /> Sync</button>
            <button onClick={() => setIsModalOpen(true)} className="bg-white text-[#0056D2] hover:bg-blue-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow"><Plus className="w-4 h-4" /> Add Tariff</button>
          </div>
        </div>
        {csvNotice && <div className="mt-4 bg-blue-600/20 border border-blue-500 text-blue-50 p-3 rounded-xl text-xs font-bold flex items-center gap-2"><Check className="w-4 h-4 text-blue-200" /> {csvNotice}</div>}
        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Select HMO - All Patients Use This</label><select value={selectedHMO} onChange={(e) => setSelectedHMO(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none">{NIGERIAN_HMOS.map((hmo) => (<option key={hmo} value={hmo}>{hmo}</option>))}</select></div>
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Category</label><select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none"><option value="ALL">ALL CATEGORIES</option><option value="DRUGS">DRUGS</option><option value="CONSULTATIONS">CONSULTATIONS</option><option value="LABORATORY">LABORATORY</option><option value="RADIOLOGY">RADIOLOGY</option><option value="PROCEDURE">PROCEDURES</option></select></div>
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Search</label><div className="relative"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or code..." className="w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner" /><Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" /></div></div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border-2 border-amber-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-amber-100 pb-3">
          <div className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2"><Database className="w-5 h-5 text-amber-600" /><Layers className="w-4 h-4 text-amber-500" />Ultimate - All Uploaded HMO Tariff CSVs ({allHmoSummary.length} HMOs) - Manage Without Disconnecting Patients</div>
          <div className="flex items-center gap-2"><span className="text-[11px] font-semibold text-slate-500">{allHmoSummary.reduce((s,x)=>s+x.count,0)} total services</span><button onClick={()=>void fetchAllHmoTariffs()} className="bg-amber-100 hover:bg-amber-200 text-amber-800 p-1.5 rounded-lg"><RefreshCw className="w-3.5 h-3.5" /></button></div>
        </div>
        {loadingAll ? (<div className="p-6 text-center text-xs text-slate-400">Loading all tariffs...</div>) : allHmoSummary.length === 0 ? (<div className="p-8 text-center"><FileText className="w-10 h-10 text-slate-200 mx-auto mb-2" /><p className="text-xs font-bold text-slate-500">No HMO tariffs uploaded yet</p></div>) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {allHmoSummary.map((entry) => (
              <div key={entry.hmo} className="border-2 border-slate-100 rounded-xl p-3 space-y-2 hover:border-amber-200 hover:bg-amber-50/50 transition">
                <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="font-extrabold text-xs text-slate-900 truncate">{entry.hmo}</p><p className="text-[11px] text-slate-600 mt-0.5">{entry.count} services{entry.lastDate ? ` • Last: ${new Date(entry.lastDate).toLocaleDateString()}` : ' • Hospital-approved list'}</p><p className="text-[10px] text-[#0056D2] font-bold mt-1">✅ Connected - {entry.hmo} patients use these prices immediately</p></div><span className="bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-1 rounded-full shrink-0">{entry.count}</span></div>
                <div className="flex gap-1.5 pt-1">
                  <label className="flex-1"><input type="file" accept=".csv" className="hidden" id={`replace-${entry.hmo}`} onChange={(e)=>{ const file = e.target.files?.[0]; if (file) void handleCsvUploadForHmo(entry.hmo, file); e.target.value=""}} /><span className={`flex items-center justify-center gap-1 w-full text-[11px] font-bold px-2 py-1.5 rounded-lg cursor-pointer border ${replacingHmo===entry.hmo ? 'bg-amber-200' : 'bg-white hover:bg-amber-100 border-amber-200 text-amber-800'}`}><Upload className="w-3 h-3" /> {replacingHmo===entry.hmo ? 'Uploading...' : 'Upload New CSV'}</span></label>
                  <button type="button" onClick={()=> setDeleteTargetHmo(entry.hmo)} className="flex-1 flex items-center justify-center gap-1 text-[11px] font-bold px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"><Trash2 className="w-3 h-3" /> Delete All</button>
                </div>
                <p className="text-[10px] text-slate-400">Re-upload keeps same HMO name → patients NOT disconnected</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3"><div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>{hospitalName} • {selectedHMO}</div><div className="text-xs font-semibold text-slate-500">Found {filteredItems.length} Records</div></div>
        {loading ? (<div className="p-10 text-center text-slate-400 text-xs">Loading...</div>) : filteredItems.length === 0 ? (<div className="p-10 text-center space-y-3"><AlertCircle className="w-8 h-8 text-slate-300 mx-auto" /><p className="text-xs font-bold text-slate-600">No tariffs for {selectedHMO}</p></div>) : (
          <div className="divide-y divide-slate-100">{filteredItems.map((item) => (<div key={item.id} className="py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between text-xs"><div className="space-y-1"><div className="font-bold text-slate-900 flex items-center gap-2">{item.name}<span className="bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded">{item.code}</span></div><div className="text-[10px] text-slate-400 font-semibold uppercase">Category: {item.category}</div></div><div className="flex items-center gap-3"><div className="text-right"><div className="font-extrabold text-slate-900 text-sm">₦{(item.price || 0).toLocaleString()}</div><span className="bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-0.5 rounded-full">{selectedHMO === 'NHIS' ? item.covered ? 'COVERED · PATIENT 10%' : 'NOT COVERED · PRIVATE PRICE' : `${selectedHMO} APPROVED`}</span></div><button type="button" onClick={() => setDeleteSingleId(item.id)} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button></div></div>))}</div>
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
      {isTemplateModalOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4"><h3 className="font-bold">{selectedHMO} CSV Format</h3>{selectedHMO === 'NHIS' ? <><div className="bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs overflow-x-auto">Code,Service Name,Category,NHIS Price,Private Price,Covered,Dosage Form,Strengths,Presentation<br/>DRG001,Paracetamol,pharmacy,750,750,true,Tablet,500mg,10 tablets<br/>LAB001,FBC,lab,500,3000,true,,,<br/>LAB002,Special test,lab,0,8000,false,,,</div><p className="text-xs text-slate-600">Covered items charge the patient 10% of the NHIS price. Uncovered items charge the full private price. The previous Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%) format also works; use 10 for covered and 0 for uncovered.</p></> : <div className="bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs">code,name,category,price<br/>DRG001,Paracetamol,DRUG,500<br/>LAB001,FBC,LABORATORY,2000</div>}<button onClick={() => setIsTemplateModalOpen(false)} className="w-full bg-slate-900 text-white py-2 rounded text-xs font-bold">Close</button></div></div>}
    </div>
  )
}
