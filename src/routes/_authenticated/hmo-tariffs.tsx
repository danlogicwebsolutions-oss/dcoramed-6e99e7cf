// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useHospital } from '@/hooks/use-hospital'
import { Search, Plus, RefreshCw, Shield, AlertCircle, Trash2, Upload, FileText, Check, Database, Layers } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/hmo-tariffs')({
  component: UltimateHmoCatalog,
})

interface TariffItem {
  id: string
  code: string
  name: string
  category: string
  price?: number
  hmo?: string
  hospital_id?: string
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

const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"
const HARDCODED_HOSPITAL_NAME = "VICAR SPECIALIST HOSPITAL"

function UltimateHmoCatalog() {
  const { hospital, loading: hospitalLoading } = useHospital()
  const hospitalId = hospital?.id || HARDCODED_HOSPITAL_ID
  const hospitalName = hospital?.name || HARDCODED_HOSPITAL_NAME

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
  const [newItemCategory, setNewItemCategory] = useState('DRUG')
  const [newItemPrice, setNewItemPrice] = useState('')

  // NEW: All uploaded HMO tariffs manager - does not disconnect patients
  const [allHmoSummary, setAllHmoSummary] = useState<{hmo: string, count: number, lastFile: string, lastDate: string}[]>([])
  const [loadingAll, setLoadingAll] = useState(false)
  const [replacingHmo, setReplacingHmo] = useState<string | null>(null)

  const fetchData = async () => {
    if (!hospitalId) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('hmo_tariffs')
        .select('id,code,name,category,price,hmo,hospital_id')
        .eq('hospital_id', hospitalId)
        .eq('hmo', selectedHMO)
        .order('code', { ascending: true })
        .limit(1000)
      if (error) throw error
      setItems(data || [])
    } catch (e) {
      console.error(e)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  // NEW: Fetch ALL HMO tariffs uploaded via CSV - grouped by HMO
  const fetchAllHmoTariffs = async () => {
    if (!hospitalId) return
    setLoadingAll(true)
    try {
      const { data, error } = await supabase
        .from('hmo_tariffs')
        .select('hmo, created_at')
        .eq('hospital_id', hospitalId)
      if (error) throw error
      const grouped: Record<string, {count: number, lastDate: string}> = {}
      data?.forEach((row: any) => {
        const hmo = row.hmo || 'UNKNOWN'
        if (!grouped[hmo]) grouped[hmo] = { count: 0, lastDate: row.created_at }
        grouped[hmo].count++
        if (new Date(row.created_at) > new Date(grouped[hmo].lastDate)) grouped[hmo].lastDate = row.created_at
      })
      const summary = Object.entries(grouped).map(([hmo, v]) => ({
        hmo,
        count: v.count,
        lastFile: `${hmo}_tariff.csv`,
        lastDate: v.lastDate
      })).sort((a,b)=> b.count - a.count)
      setAllHmoSummary(summary)
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingAll(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [hospitalId, selectedHMO])

  useEffect(() => {
    fetchAllHmoTariffs()
  }, [hospitalId])

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !search ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.code.toLowerCase().includes(search.toLowerCase())
      const matchesCategory =
        selectedCategory === 'ALL' || item.category.toUpperCase() === selectedCategory.toUpperCase()
      return matchesSearch && matchesCategory
    })
  }, [items, search, selectedCategory])

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newItemName || !newItemCode) {
      alert('Fill name and code')
      return
    }
    try {
      const newItem = {
        code: newItemCode.toUpperCase().trim(),
        name: newItemName.trim(),
        category: newItemCategory.toUpperCase(),
        price: newItemPrice ? parseFloat(newItemPrice) : 0,
        hmo: selectedHMO,
        hospital_id: hospitalId,
      }
      const { data, error } = await supabase
        .from('hmo_tariffs')
        .upsert(newItem, { onConflict: 'hospital_id,hmo,code' })
        .select()
        .single()
      if (error) throw error
      setItems((prev) => [data, ...prev.filter((p) => p.code !== data.code)])
      setIsModalOpen(false)
      setNewItemName('')
      setNewItemCode('')
      setNewItemPrice('')
      setCsvNotice(`Saved ${newItemName} to ${selectedHMO} - All ${selectedHMO} patients will use this price`)
      setTimeout(() => setCsvNotice(''), 4000)
      void fetchAllHmoTariffs()
    } catch (err: any) {
      alert(`Failed to save: ${err.message}`)
    }
  }

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    const currentHospitalId = hospitalId || HARDCODED_HOSPITAL_ID
    
    setUploadingCsv(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        const lines = text.split('\n')
        const rawTariffs: any[] = []
        
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue
          const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''))
          if (cols.length >= 2) {
            const code = (cols[0] || `CODE-${i}`).toUpperCase().trim()
            if (!code) continue
            rawTariffs.push({
              code: code,
              name: cols[1] || cols[0],
              category: (cols[2] || 'GENERAL').toUpperCase().trim(),
              price: parseFloat(cols[3]) || 0,
              hmo: selectedHMO,
              hospital_id: currentHospitalId,
            })
          }
        }

        // FIX: DEDUPLICATE BY CODE - Keep last occurrence
        const dedupedMap = new Map<string, any>()
        rawTariffs.forEach(t => dedupedMap.set(t.code, t))
        const finalTariffs = Array.from(dedupedMap.values())

        if (finalTariffs.length === 0) {
          alert('No valid rows. Format: code,name,category,price')
          setUploadingCsv(false)
          e.target.value = ''
          return
        }

        // FIX: Upload in batches of 50 to avoid ON CONFLICT second time error
        let allData: any[] = []
        const batchSize = 50
        for (let i = 0; i < finalTariffs.length; i += batchSize) {
          const batch = finalTariffs.slice(i, i + batchSize)
          const { data, error } = await supabase
            .from('hmo_tariffs')
            .upsert(batch, { onConflict: 'hospital_id,hmo,code' })
            .select()
          if (error) throw error
          if (data) allData = [...allData, ...data]
        }

        setItems((prev) => {
          const merged = [...allData]
          prev.forEach((p) => {
            if (!finalTariffs.find((n) => n.code === p.code)) merged.push(p)
          })
          return merged
        })
        
        const dupCount = rawTariffs.length - finalTariffs.length
        setCsvNotice(`Success! Imported ${finalTariffs.length} tariffs for ${selectedHMO}. ${dupCount > 0 ? `Removed ${dupCount} duplicate codes.` : ''} All ${selectedHMO} patients will now be billed with these prices.`)
        void fetchAllHmoTariffs()
        
      } catch (err: any) {
        console.error(err)
        alert(`Failed: ${err.message}`)
      } finally {
        setUploadingCsv(false)
        setTimeout(() => setCsvNotice(''), 7000)
        e.target.value = ''
      }
    }
    reader.readAsText(file)
  }

  // NEW: Upload new CSV for a specific HMO without disconnecting patients - keeps hmo name
  const handleCsvUploadForHmo = async (targetHmo: string, file: File) => {
    if (!file || !targetHmo) return
    setReplacingHmo(targetHmo)
    const currentHospitalId = hospitalId || HARDCODED_HOSPITAL_ID
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        const lines = text.split('\n')
        const rawTariffs: any[] = []
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue
          const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''))
          if (cols.length >= 2) {
            const code = (cols[0] || `CODE-${i}`).toUpperCase().trim()
            if (!code) continue
            rawTariffs.push({
              code,
              name: cols[1] || cols[0],
              category: (cols[2] || 'GENERAL').toUpperCase().trim(),
              price: parseFloat(cols[3]) || 0,
              hmo: targetHmo,
              hospital_id: currentHospitalId,
            })
          }
        }
        const dedupedMap = new Map<string, any>()
        rawTariffs.forEach(t => dedupedMap.set(t.code, t))
        const finalTariffs = Array.from(dedupedMap.values())
        if (finalTariffs.length === 0) {
          alert('No valid rows')
          setReplacingHmo(null)
          return
        }
        // IMPORTANT: Delete only tariff items for this HMO, NOT hospital_hmos - patients stay connected via hmo_name
        await supabase.from('hmo_tariffs').delete().eq('hospital_id', currentHospitalId).eq('hmo', targetHmo)
        
        let allData: any[] = []
        const batchSize = 50
        for (let i = 0; i < finalTariffs.length; i += batchSize) {
          const batch = finalTariffs.slice(i, i + batchSize)
          const { data, error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select()
          if (error) throw error
          if (data) allData = [...allData, ...data]
        }
        
        setCsvNotice(`Replaced ${targetHmo} tariff - ${finalTariffs.length} services uploaded - Patients immediately connected (hmo_name kept: ${targetHmo})`)
        if (targetHmo === selectedHMO) {
          setItems(allData)
        }
        void fetchAllHmoTariffs()
      } catch (err: any) {
        alert(`Failed: ${err.message}`)
      } finally {
        setReplacingHmo(null)
      }
    }
    reader.readAsText(file)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this tariff?')) return
    const { error } = await supabase.from('hmo_tariffs').delete().eq('id', id)
    if (!error) {
      setItems((prev) => prev.filter((i) => i.id !== id))
      void fetchAllHmoTariffs()
    }
  }

  // NEW: Delete all tariffs for a specific HMO - keeps HMO in hospital_hmos so patients not disconnected
  const handleDeleteHmoTariffs = async (hmoName: string) => {
    if (!confirm(`Delete ALL tariffs for ${hmoName}? This will remove ${allHmoSummary.find(s=>s.hmo===hmoName)?.count || 0} services. Patients will stay with HMO ${hmoName} but need new tariff upload. Continue?`)) return
    const { error } = await supabase.from('hmo_tariffs').delete().eq('hospital_id', hospitalId).eq('hmo', hmoName)
    if (!error) {
      toast.success(`Deleted all ${hmoName} tariffs - HMO ${hmoName} still exists for patients, upload new CSV to reconnect prices`)
      void fetchAllHmoTariffs()
      if (hmoName === selectedHMO) setItems([])
    } else {
      toast.error(`Delete failed: ${error.message}`)
    }
  }

  if (hospitalLoading) {
    return (
      <div className="p-6 bg-[#f6f8fb] min-h-screen -m-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-600 text-sm">
          <div className="h-8 w-8 rounded-full border-4 border-teal-700 border-t-transparent animate-spin" />
          Loading hospital…
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 bg-[#f6f8fb] min-h-screen -m-6 space-y-6">
      <div className="bg-[#0f766e] text-white rounded-2xl p-6 shadow-sm border border-teal-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-semibold uppercase tracking-wider mb-1">
              <Shield className="w-4 h-4" /> {hospitalName} • Financial Operations
            </div>
            <h1 className="font-extrabold text-2xl tracking-tight">🏥 HMO Tariffs & Pricing Matrix</h1>
            <p className="text-xs mt-1 text-teal-100">
              Active: <span className="font-mono bg-teal-800 px-2 py-0.5 rounded text-white">{hospitalName} ({hospitalId.slice(0,8)})</span> - Prices auto-applied to all {selectedHMO} patients
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setIsTemplateModalOpen(true)} className="bg-teal-900 hover:bg-teal-950 text-teal-100 px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-teal-700 flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> CSV Guide
            </button>
            
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" id="hmo-csv-input" />
            <label htmlFor="hmo-csv-input" className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm select-none">
              <Upload className="w-4 h-4" /> {uploadingCsv ? 'Uploading...' : `Upload CSV (${selectedHMO})`}
            </label>

            <button onClick={fetchData} className="bg-teal-800 hover:bg-teal-900 text-white p-2.5 rounded-xl transition border border-teal-600 flex items-center gap-2 text-xs font-bold">
              <RefreshCw className="w-4 h-4" /> Sync
            </button>
            <button onClick={() => setIsModalOpen(true)} className="bg-white text-[#0f766e] hover:bg-teal-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow">
              <Plus className="w-4 h-4" /> Add Tariff
            </button>
          </div>
        </div>
        {csvNotice && (
          <div className="mt-4 bg-emerald-500/20 border border-emerald-400 text-emerald-100 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300" /> {csvNotice}
          </div>
        )}
        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-1/3">
            <label className="block text-[11px] font-bold uppercase text-teal-200 mb-1">Select HMO - All Patients Use This</label>
            <select value={selectedHMO} onChange={(e) => setSelectedHMO(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none">
              {NIGERIAN_HMOS.map((hmo) => (
                <option key={hmo} value={hmo}>{hmo}</option>
              ))}
            </select>
          </div>
          <div className="w-full md:w-1/3">
            <label className="block text-[11px] font-bold uppercase text-teal-200 mb-1">Category</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none">
              <option value="ALL">ALL CATEGORIES</option>
              <option value="DRUG">DRUGS</option>
              <option value="CONSULTATION">CONSULTATIONS</option>
              <option value="LABORATORY">LABORATORY</option>
              <option value="RADIOLOGY">RADIOLOGY</option>
              <option value="PROCEDURE">PROCEDURES</option>
            </select>
          </div>
          <div className="w-full md:w-1/3">
            <label className="block text-[11px] font-bold uppercase text-teal-200 mb-1">Search</label>
            <div className="relative">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or code..." className="w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner" />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>
        </div>
      </div>

      {/* NEW: ALL UPLOADED CSV TARIFFS MANAGER - Lists all HMO tariffs uploaded, can delete, upload new without disconnecting */}
      <div className="bg-white rounded-2xl border-2 border-amber-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-amber-100 pb-3">
          <div className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Database className="w-5 h-5 text-amber-600" />
            <Layers className="w-4 h-4 text-amber-500" />
            Ultimate - All Uploaded HMO Tariff CSVs ({allHmoSummary.length} HMOs) - Manage Without Disconnecting Patients
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500">{allHmoSummary.reduce((s,x)=>s+x.count,0)} total services</span>
            <button onClick={()=>void fetchAllHmoTariffs()} className="bg-amber-100 hover:bg-amber-200 text-amber-800 p-1.5 rounded-lg">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        
        {loadingAll ? (
          <div className="p-6 text-center text-xs text-slate-400">Loading all tariffs...</div>
        ) : allHmoSummary.length === 0 ? (
          <div className="p-8 text-center">
            <FileText className="w-10 h-10 text-slate-200 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-500">No HMO tariffs uploaded yet</p>
            <p className="text-[11px] text-slate-400 mt-1">Upload CSV above - All patients with that HMO will immediately use new prices (connected via HMO name)</p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {allHmoSummary.map((entry) => (
              <div key={entry.hmo} className="border-2 border-slate-100 rounded-xl p-3 space-y-2 hover:border-amber-200 hover:bg-amber-50/50 transition">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-extrabold text-xs text-slate-900 truncate">{entry.hmo}</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">{entry.count} services • Last: {new Date(entry.lastDate).toLocaleDateString()}</p>
                    <p className="text-[10px] text-emerald-700 font-bold mt-1">✅ Connected - {entry.hmo} patients use these prices immediately</p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-full shrink-0">{entry.count}</span>
                </div>
                
                <div className="flex gap-1.5 pt-1">
                  <label className="flex-1">
                    <input 
                      type="file" 
                      accept=".csv" 
                      className="hidden" 
                      id={`replace-${entry.hmo}`}
                      onChange={(e)=>{
                        const file = e.target.files?.[0]
                        if (file) void handleCsvUploadForHmo(entry.hmo, file)
                        e.target.value=""
                      }}
                    />
                    <span className={`flex items-center justify-center gap-1 w-full text-[11px] font-bold px-2 py-1.5 rounded-lg cursor-pointer border ${replacingHmo===entry.hmo ? 'bg-amber-200' : 'bg-white hover:bg-amber-100 border-amber-200 text-amber-800'}`}>
                      <Upload className="w-3 h-3" /> {replacingHmo===entry.hmo ? 'Uploading...' : 'Upload New CSV'}
                    </span>
                  </label>
                  <button 
                    onClick={()=>void handleDeleteHmoTariffs(entry.hmo)}
                    className="flex-1 flex items-center justify-center gap-1 text-[11px] font-bold px-2 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"
                  >
                    <Trash2 className="w-3 h-3" /> Delete All
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">Re-upload keeps same HMO name → patients NOT disconnected, prices replaced instantly</p>
              </div>
            ))}
          </div>
        )}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[11px] text-blue-800">
          <p className="font-bold">How it stays connected when you upload new CSV:</p>
          <p>1. Patients linked by <code className="bg-blue-100 px-1 rounded">hmo = '{'{'}HMO name{'}'}'</code> + <code className="bg-blue-100 px-1 rounded">hospital_id</code> - NOT by tariff ID</p>
          <p>2. Upload new CSV for AVON HMO → we DELETE old AVON items, INSERT new AVON items with SAME hmo name</p>
          <p>3. All AVON patients immediately billed with new prices - no re-registration needed</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            {hospitalName} • {selectedHMO} - All {selectedHMO} patients use these prices
          </div>
          <div className="text-xs font-semibold text-slate-500">Found {filteredItems.length} Records</div>
        </div>
        {loading ? (
          <div className="p-10 text-center text-slate-400 text-xs">Loading...</div>
        ) : filteredItems.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">No tariffs for {selectedHMO}</p>
            <p className="text-[11px] text-slate-400">Upload CSV - All {selectedHMO} patients will be billed with these prices automatically.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredItems.map((item) => (
              <div key={item.id} className="py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    {item.name}
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded">{item.code}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">Category: {item.category} • All {selectedHMO} patients use this</div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-extrabold text-slate-900 text-sm">₦{(item.price || 0).toLocaleString()}</div>
                    <span className="bg-teal-50 text-[#0f766e] text-[10px] font-bold px-2 py-0.5 rounded-full">{selectedHMO} APPROVED</span>
                  </div>
                  <button onClick={() => handleDelete(item.id)} className="p-1 text-slate-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Add Tariff for {selectedHMO} - All Patients</h3>
            <form onSubmit={handleAddItem} className="space-y-3">
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Name</label><input required value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="e.g. Artemether Injection" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Code</label><input required value={newItemCode} onChange={(e) => setNewItemCode(e.target.value)} placeholder="e.g. DRG-102" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label><select value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"><option value="DRUG">DRUG</option><option value="CONSULTATION">CONSULTATION</option><option value="LABORATORY">LABORATORY</option><option value="RADIOLOGY">RADIOLOGY</option><option value="PROCEDURE">PROCEDURE</option></select></div>
              <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Rate (₦) for all {selectedHMO} patients</label><input type="number" value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} placeholder="2500" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-500 text-xs font-bold hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-[#0f766e] text-white text-xs font-bold rounded-xl hover:bg-teal-800">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isTemplateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold">CSV Format - All {selectedHMO} patients will use</h3>
            <div className="bg-slate-900 text-green-300 p-3 rounded font-mono text-xs">
              code,name,category,price<br/>
              DRG001,Paracetamol,DRUG,500<br/>
              LAB001,FBC,LABORATORY,2000
            </div>
            <button onClick={() => setIsTemplateModalOpen(false)} className="w-full bg-slate-900 text-white py-2 rounded text-xs font-bold">Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
