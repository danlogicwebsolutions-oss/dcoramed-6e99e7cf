import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useHospital } from '@/hooks/use-hospital' // Using your existing hook
import { Search, Plus, RefreshCw, Shield, AlertCircle, Edit2, Trash2, Upload, FileText, Download, Check } from 'lucide-react'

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
]

function UltimateHmoCatalog() {
  const { hospital } = useHospital() // Utilizing your existing hook
  const hospitalName = hospital?.name || 'Hospital Portal'

  const [selectedHMO, setSelectedHMO] = useState('AXA MANSARD')
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [items, setItems] = useState<TariffItem[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  
  // NEW: States for CSV Upload & Template Modals
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false)
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false)
  const [uploadingCsv, setUploadingCsv] = useState(false)
  const [csvNotice, setCsvNotice] = useState('')

  const [newItemName, setNewItemName] = useState('')
  const [newItemCode, setNewItemCode] = useState('')
  const [newItemCategory, setNewItemCategory] = useState('DRUG')
  const [newItemPrice, setNewItemPrice] = useState('')

  const fetchData = async () => {
    setLoading(true)
    try {
      const { data: master, error } = await supabase
        .from('master_medical_items')
        .select('id,code,name,category')
        .limit(100)

      if (error || !master || master.length === 0) throw error
      setItems(master)
    } catch (e) {
      setItems([
        { id: '1', code: 'DRG001', name: 'Paracetamol 500mg', category: 'DRUG', price: 500 },
        { id: '2', code: 'DRG002', name: 'Amoxicillin 500mg', category: 'DRUG', price: 2500 },
        { id: '3', code: 'CNS001', name: 'General Consultation', category: 'CONSULTATION', price: 5000 },
        { id: '4', code: 'LAB001', name: 'Full Blood Count (FBC)', category: 'LABORATORY', price: 4500 },
        { id: '5', code: 'RAD001', name: 'Chest X-Ray', category: 'RADIOLOGY', price: 8000 },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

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

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newItemName || !newItemCode) return

    const newItem: TariffItem = {
      id: String(Date.now()),
      code: newItemCode.toUpperCase(),
      name: newItemName,
      category: newItemCategory,
      price: newItemPrice ? parseFloat(newItemPrice) : 0,
    }

    setItems((prev) => [newItem, ...prev])
    setIsModalOpen(false)
    setNewItemName('')
    setNewItemCode('')
    setNewItemPrice('')
  }

  // NEW: CSV File Uploader & Parser Handler
  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingCsv(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        const lines = text.split('\n')
        const newTariffs: TariffItem[] = []

        // Expected CSV format: code,name,category,price
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim()
          if (!line) continue
          const cols = line.split(',').map(c => c.trim().replace(/^["']|["']$/g, ''))
          if (cols.length >= 4) {
            newTariffs.push({
              id: 'csv-' + Date.now() + '-' + i,
              code: cols[0].toUpperCase(),
              name: cols[1],
              category: cols[2].toUpperCase(),
              price: parseFloat(cols[3]) || 0,
              hmo: selectedHMO
            })
          }
        }

        if (newTariffs.length > 0) {
          setItems(prev => [...newTariffs, ...prev])
          setCsvNotice(`Successfully imported ${newTariffs.length} tariff items for ${selectedHMO}!`)
        } else {
          alert('No valid rows found. Please check your CSV format.')
        }
      } catch (err) {
        console.error('CSV parse error:', err)
        alert('Failed to parse CSV file format.')
      } finally {
        setUploadingCsv(false)
        setTimeout(() => setCsvNotice(''), 5000)
      }
    }
    reader.readAsText(file)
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
              Active Hospital Context: <span className="font-mono bg-teal-800 px-2 py-0.5 rounded text-white">{hospitalName}</span>
            </p>
          </div>

          {/* NEW & EXISTING BUTTONS */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setIsTemplateModalOpen(true)}
              className="bg-teal-900 hover:bg-teal-950 text-teal-100 px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-teal-700 flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4" /> CSV Format Guide
            </button>
            <label className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm">
              <Upload className="w-4 h-4" /> {uploadingCsv ? 'Uploading...' : `Upload CSV (${selectedHMO})`}
              <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
            </label>
            <button
              onClick={fetchData}
              className="bg-teal-800 hover:bg-teal-900 text-white p-2.5 rounded-xl transition border border-teal-600 flex items-center gap-2 text-xs font-bold"
            >
              <RefreshCw className="w-4 h-4" /> Sync
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-white text-[#0f766e] hover:bg-teal-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow"
            >
              <Plus className="w-4 h-4" /> Add Tariff
            </button>
          </div>
        </div>

        {/* CSV Notice Banner */}
        {csvNotice && (
          <div className="mt-4 bg-emerald-500/20 border border-emerald-400 text-emerald-100 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-300" /> {csvNotice}
          </div>
        )}

        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-1/3">
            <label className="block text-[11px] font-bold uppercase text-teal-200 mb-1">Select HMO Partner</label>
            <select
              value={selectedHMO}
              onChange={(e) => setSelectedHMO(e.target.value)}
              className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none"
            >
              {NIGERIAN_HMOS.map((hmo) => (
                <option key={hmo} value={hmo}>{hmo}</option>
              ))}
            </select>
          </div>

          <div className="w-full md:w-1/3">
            <label className="block text-[11px] font-bold uppercase text-teal-200 mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none"
            >
              <option value="ALL">ALL CATEGORIES</option>
              <option value="DRUG">DRUGS & PHARMACY</option>
              <option value="CONSULTATION">CONSULTATIONS</option>
              <option value="LABORATORY">LABORATORY</option>
              <option value="RADIOLOGY">RADIOLOGY</option>
              <option value="PROCEDURE">PROCEDURES</option>
            </select>
          </div>

          <div className="w-full md:w-1/3">
            <label className="block text-[11px] font-bold uppercase text-teal-200 mb-1">Search Items</label>
            <div className="relative">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by item name or code..."
                className="w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            {hospitalName} • HMO Price Index: <span className="text-[#0f766e] font-extrabold">{selectedHMO}</span>
          </div>
          <div className="text-xs font-semibold text-slate-500">
            Found {filteredItems.length} Tariff Records
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-400 text-xs font-medium">Loading medical tariffs...</div>
        ) : filteredItems.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">No tariff items found for search: "{search}"</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredItems.map((item) => (
              <div key={item.id} className="py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between text-xs">
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 flex items-center gap-2">
                    {item.name}
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded">
                      {item.code}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold uppercase">
                    Category: {item.category} • Partner: {item.hmo || selectedHMO}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-extrabold text-slate-900 text-sm">
                      ₦{(item.price || 2500).toLocaleString()}
                    </div>
                    <span className="bg-teal-50 text-[#0f766e] text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {selectedHMO} APPROVED
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button className="p-1 text-slate-400 hover:text-teal-700">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button className="p-1 text-slate-400 hover:text-rose-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={() => (window.location.href = '/hospital')}
          className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-full text-xs font-bold transition shadow-md"
        >
          ← Back to {hospitalName} Dashboard
        </button>
      </div>

      {/* MODAL: Add Single Tariff */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Add Tariff Entry for {hospitalName}</h3>
            <form onSubmit={handleAddItem} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item / Service Name</label>
                <input
                  required
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Artemether Injection 80mg"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Code</label>
                <input
                  required
                  value={newItemCode}
                  onChange={(e) => setNewItemCode(e.target.value)}
                  placeholder="e.g. DRG-102"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                >
                  <option value="DRUG">DRUG</option>
                  <option value="CONSULTATION">CONSULTATION</option>
                  <option value="LABORATORY">LABORATORY</option>
                  <option value="RADIOLOGY">RADIOLOGY</option>
                  <option value="PROCEDURE">PROCEDURE</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Negotiated Rate (₦) for {selectedHMO}</label>
                <input
                  type="number"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="2500"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-500 text-xs font-bold hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0f766e] text-white text-xs font-bold rounded-xl hover:bg-teal-800"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW MODAL: CSV Template Format Guide */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0f766e]" /> HMO CSV Tariff Format Guide
              </h3>
              <span className="bg-teal-50 text-[#0f766e] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">Template Specs</span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              To bulk upload agreed tariffs for <strong className="text-slate-900">{selectedHMO}</strong>, your CSV file must follow the exact column structure below (including the header row):
            </p>

            <div className="bg-slate-900 text-teal-300 font-mono p-4 rounded-2xl text-[11px] overflow-x-auto space-y-1">
              <div>code,name,category,price</div>
              <div>DRG001,Paracetamol 500mg,DRUG,500</div>
              <div>CNS001,General Consultation,CONSULTATION,5000</div>
              <div>LAB001,Full Blood Count (FBC),LABORATORY,4500</div>
              <div>RAD001,Chest X-Ray,RADIOLOGY,8000</div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  const csvContent = "code,name,category,price\nDRG001,Paracetamol 500mg,DRUG,500\nCNS001,General Consultation,CONSULTATION,5000\nLAB001,Full Blood Count (FBC),LABORATORY,4500\nRAD001,Chest X-Ray,RADIOLOGY,8000";
                  const blob = new Blob([csvContent], { type: 'text/csv' });
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${selectedHMO.toLowerCase().replace(/\s+/g, '_')}_tariff_template.csv`;
                  a.click();
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow"
              >
                <Download className="w-4 h-4" /> Download Sample CSV Template
              </button>
              <button
                onClick={() => setIsTemplateModalOpen(false)}
                className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold text-xs transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
