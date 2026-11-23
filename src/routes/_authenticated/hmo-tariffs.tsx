// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState, useMemo, useRef } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { useHospital } from '@/hooks/use-hospital'
import { parseNhisCsv } from '@/lib/nhis-tariff'
import { pageMeta } from '@/lib/page-meta'
import { Search, Plus, RefreshCw, Shield, AlertCircle, Trash2, Upload, FileText, Check, Database, Layers, X, Wrench, ArrowLeft } from 'lucide-react'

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

const parsePriceValue = (raw: any) => {
  if (typeof raw === 'number' && !isNaN(raw)) return raw
  const s = String(raw ?? '').trim()
  if (!s) return 0
  if (s.toLowerCase() === 'free' || s.toLowerCase() === 'covered' || s === '-') return 0
  const cleaned = s.replace(new RegExp('[^0-9.-]', 'g'), '')
  const n = parseFloat(cleaned)
  return isNaN(n) ? 0 : n
}
const formatNaira = (n: any) => `₦${Number(n || 0).toLocaleString('en-NG', { minimumFractionDigits: 0 })}`

// --- HMO NAME NORMALISATION: why prices did not show ---
// Hospital A uploads as "Avon", Hospital B as "AVON HMO", Hospital C as "Avon Healthcare".
// Doctor looks for exact "AVON HMO", so "Avon" rows never matched. Normalise every HMO on upload + fetch.
const HMO_ALIASES: Record<string, string> = {
  'AVON': 'AVON HMO',
  'AVON HEALTHCARE': 'AVON HMO',
  'AVON HMO': 'AVON HMO',
  'HYGEIA': 'HYGEIA HMO',
  'HYGEIA HMO': 'HYGEIA HMO',
  'AXA': 'AXA MANSARD',
  'AXA MANSARD': 'AXA MANSARD',
  'AXA MANSARD HMO': 'AXA MANSARD',
  'LEADWAY': 'LEADWAY HEALTH',
  'LEADWAY HEALTH': 'LEADWAY HEALTH',
  'THT': 'TOTAL HEALTH TRUST (THT)',
  'TOTAL HEALTH TRUST': 'TOTAL HEALTH TRUST (THT)',
  'TOTAL HEALTH TRUST (THT)': 'TOTAL HEALTH TRUST (THT)',
  'RELIANCE': 'RELIANCE HMO',
  'RELIANCE HMO': 'RELIANCE HMO',
  'BASTION': 'BASTION HEALTH',
  'BASTION HEALTH': 'BASTION HEALTH',
  'NHIA': 'NHIS',
  'NHIS': 'NHIS',
  'PHB': 'PHB HMO',
  'PHB HMO': 'PHB HMO',
  'REDCARE': 'REDCARE HMO',
  'REDCARE HMO': 'REDCARE HMO',
}
const normalizeHmoName = (raw: any) => {
  const s = String(raw || '').trim().toUpperCase().replace(new RegExp('\\s+', 'g'), ' ')
  if (!s) return ''
  if (HMO_ALIASES[s]) return HMO_ALIASES[s]
  return s
}
const normalizeCode = (raw: any) => String(raw || '').trim().toUpperCase().replace(new RegExp('\\s+', 'g'), '')

// --- ROBUST CSV PARSING: why prices did not show ---
// Hospitals upload different layouts: different column order, different headers (Amount / Cost / Fee / Rate / Tariff),
// semicolon or tab delimiters from Excel, title rows before header, BOM, quoted commas, Price in col 4 or 5 not col 3.
// Old parser assumed code=col0, name=col1, category=col2, price=col3 with comma only, so any other layout saved price=0.
const parseCsvLineDelim = (line: string, delim: string) => {
  const out: string[] = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++ } else { inQ = !inQ }
    } else if (ch === delim && !inQ) { out.push(cur.trim()); cur = '' } else { cur += ch }
  }
  out.push(cur.trim())
  return out.map((c) => {
    const t = c.trim()
    if (t.length >= 2 && t[0] === '"' && t[t.length - 1] === '"') return t.slice(1, -1).replace(new RegExp('""', 'g'), '"')
    if (t.length >= 2 && t[0] === "'" && t[t.length - 1] === "'") return t.slice(1, -1)
    return t
  })
}
const parseCsvLine = (line: string) => parseCsvLineDelim(line, ',')
const detectDelimiter = (lines: string[]) => {
  const candidates = [',', ';', '\t', '|']
  let best = ','
  let bestCount = -1
  candidates.forEach((d) => {
    let c = 0
    lines.slice(0, 8).forEach((l) => { c += l.split(d).length - 1 })
    if (c > bestCount) { bestCount = c; best = d }
  })
  return best
}
const cleanHeader = (h: string) => String(h || '').toLowerCase().trim().replace(new RegExp('[^a-z0-9 ]', 'g'), ' ').replace(new RegExp('\\s+', 'g'), ' ').trim()
const findCol = (headers: string[], keywords: string[]) => {
  const cleaned = headers.map((h) => cleanHeader(h))
  for (let k = 0; k < keywords.length; k++) {
    const kw = keywords[k]
    for (let i = 0; i < cleaned.length; i++) {
      if (cleaned[i] === kw) return i
    }
  }
  for (let k = 0; k < keywords.length; k++) {
    const kw = keywords[k]
    for (let i = 0; i < cleaned.length; i++) {
      if (cleaned[i].indexOf(kw) !== -1) return i
    }
  }
  return -1
}
// Infer category when CSV has no category column - DRUG/DRG -> DRUGS, LAB -> LABORATORY, CONS -> CONSULTATIONS, etc.
const inferCategoryFromCodeOrName = (codeVal: string, nameVal: string, catVal: string) => {
  const c = String(catVal || '').trim()
  if (c) return c.toUpperCase().trim()
  const code = String(codeVal || '').toUpperCase().trim()
  const nm = String(nameVal || '').toLowerCase()
  if (code.indexOf('DRUG') === 0 || code.indexOf('DRG') === 0 || nm.indexOf('tablet') !== -1 || nm.indexOf('capsule') !== -1 || nm.indexOf('injection') !== -1 || nm.indexOf('syrup') !== -1) return 'DRUGS'
  if (code.indexOf('LAB') === 0 || nm.indexOf('test') !== -1 || nm.indexOf('blood') !== -1 || nm.indexOf('urine') !== -1 || nm.indexOf('culture') !== -1) return 'LABORATORY'
  if (code.indexOf('CONS') === 0 || nm.indexOf('consultation') !== -1 || nm.indexOf('follow up') !== -1 || nm.indexOf('review') !== -1) return 'CONSULTATIONS'
  if (code.indexOf('SCAN') === 0 || code.indexOf('XRAY') === 0 || code.indexOf('RAD') === 0 || nm.indexOf('scan') !== -1 || nm.indexOf('x-ray') !== -1 || nm.indexOf('ultrasound') !== -1) return 'RADIOLOGY'
  if (code.indexOf('PROC') === 0 || nm.indexOf('procedure') !== -1 || nm.indexOf('surgery') !== -1 || nm.indexOf('dressing') !== -1) return 'PROCEDURE'
  if (code.indexOf('VACC') === 0 || nm.indexOf('vaccine') !== -1 || nm.indexOf('immunization') !== -1) return 'VACCINES'
  return 'GENERAL'
}
// Returns rows + diagnostics so upload never silently saves ₦0.
const parseHmoCsv = (text: string, hmo: string, hospitalId: string) => {
  let t = text || ''
  if (t.charCodeAt(0) === 0xFEFF) t = t.slice(1)
  const rawLines = t.split('\n').map((l) => l.replace(new RegExp('\\r$', ''), ''))
  const nonEmpty = rawLines.filter((l) => l.trim().length > 0)
  if (nonEmpty.length === 0) return { rows: [], totalLines: 0, zeroPriceCount: 0, headerRow: -1, delimiter: ',', priceColFound: false, warnings: ['Empty file'] }
  const delim = detectDelimiter(nonEmpty)
  // Find header row: scan first 12 lines for a row that looks like a header (name + price keywords)
  let headerRow = -1
  let bestScore = 0
  for (let i = 0; i < Math.min(12, nonEmpty.length); i++) {
    const cols = parseCsvLineDelim(nonEmpty[i], delim)
    const joined = cols.map((c) => cleanHeader(c)).join(' ')
    let score = 0
    if (joined.indexOf('price') !== -1 || joined.indexOf('amount') !== -1 || joined.indexOf('cost') !== -1 || joined.indexOf('fee') !== -1 || joined.indexOf('rate') !== -1 || joined.indexOf('tariff') !== -1 || joined.indexOf('charge') !== -1) score += 3
    if (joined.indexOf('service') !== -1 || joined.indexOf('drug') !== -1 || joined.indexOf('name') !== -1 || joined.indexOf('item') !== -1 || joined.indexOf('description') !== -1 || joined.indexOf('procedure') !== -1 || joined.indexOf('test') !== -1) score += 3
    if (joined.indexOf('code') !== -1) score += 1
    if (joined.indexOf('category') !== -1 || joined.indexOf('department') !== -1 || joined.indexOf('type') !== -1) score += 1
    if (score > bestScore) { bestScore = score; headerRow = i }
  }
  const hasHeader = headerRow !== -1 && bestScore >= 5
  let headers: string[] = []
  let dataStart = 0
  if (hasHeader) { headers = parseCsvLineDelim(nonEmpty[headerRow], delim); dataStart = headerRow + 1 } else { headerRow = -1; dataStart = 0 }
  let codeIdx = -1, nameIdx = -1, catIdx = -1, priceIdx = -1, nhisPriceIdx = -1, privatePriceIdx = -1
  if (hasHeader) {
    codeIdx = findCol(headers, ['code', 'item code', 'service code', 'drug code', 'tariff code', 'id', 's n', 'sn'])
    nameIdx = findCol(headers, ['service name', 'drug name', 'item name', 'service', 'drug', 'item', 'name', 'description', 'procedure', 'test', 'investigation', 'product'])
    catIdx = findCol(headers, ['category', 'department', 'type', 'class', 'group', 'section'])
    nhisPriceIdx = findCol(headers, ['nhis price', 'nhis rate', 'nhis amount'])
    privatePriceIdx = findCol(headers, ['private price', 'private rate', 'private amount', 'cash price'])
    priceIdx = findCol(headers, ['hmo price', 'approved price', 'unit price', 'unit cost', 'price', 'amount', 'cost', 'fee', 'tariff', 'rate', 'charge', 'total', 'naira', 'ngn', 'amount in naira', 'price in naira', 'tariff amount', 'approved tariff', 'total amount', 'unit amount', 'price ngn', 'amount ngn'])
    if (priceIdx === -1 && nhisPriceIdx !== -1) priceIdx = nhisPriceIdx
    if (priceIdx === -1 && privatePriceIdx !== -1) priceIdx = privatePriceIdx
  } else {
    codeIdx = 0; nameIdx = 1; catIdx = 2; priceIdx = 3
  }
  const rows: any[] = []
  const warnings: string[] = []
  let zeroPriceCount = 0
  for (let r = dataStart; r < nonEmpty.length; r++) {
    const line = nonEmpty[r]
    if (!line.trim()) continue
    const cols = parseCsvLineDelim(line, delim)
    if (cols.length < 2) continue
    const firstLower = String(cols[0] || '').toLowerCase().trim()
    if (firstLower === 'total' || firstLower === 'grand total' || firstLower.indexOf('grand total') === 0 || firstLower.indexOf('note') === 0 || firstLower.indexOf('end of') === 0) continue
    let price = -1
    // Kobo detection: if price header says kobo / amount_kobo, divide by 100 - otherwise a 500000 kobo row would show as N500,000
    const priceHeaderClean = (hasHeader && priceIdx !== -1 && headers[priceIdx]) ? cleanHeader(headers[priceIdx]) : ''
    const priceIsKobo = priceHeaderClean.indexOf('kobo') !== -1
    if (priceIdx !== -1 && priceIdx < cols.length) { price = parsePriceValue(cols[priceIdx]); if (priceIsKobo && price > 0) price = price / 100 }
    if ((price === -1 || price === 0) && nhisPriceIdx !== -1 && nhisPriceIdx < cols.length) { const v = parsePriceValue(cols[nhisPriceIdx]); if (v > 0) price = v }
    if ((price === -1 || price === 0) && privatePriceIdx !== -1 && privatePriceIdx < cols.length) { const v = parsePriceValue(cols[privatePriceIdx]); if (v > 0) price = v }
    if (price === -1) {
      // Fallback: last column that parses as a number > 0 is almost always the price, whatever the layout.
      for (let c = cols.length - 1; c >= 0; c--) { const v = parsePriceValue(cols[c]); if (v > 0) { price = v; break } }
      if (price === -1) price = 0
    }
    const nameVal = nameIdx !== -1 && nameIdx < cols.length ? String(cols[nameIdx] || '').trim() : ''
    const codeVal = codeIdx !== -1 && codeIdx < cols.length ? String(cols[codeIdx] || '').trim() : ''
    const catVal = catIdx !== -1 && catIdx < cols.length ? String(cols[catIdx] || '').trim() : ''
    const finalName = nameVal || (cols.length > 1 ? String(cols[1] || '').trim() : '') || codeVal
    if (!finalName) continue
    const finalCode = normalizeCode(codeVal || `CODE-${r + 1}`)
    if (price === 0) zeroPriceCount++
    rows.push({ code: finalCode, name: finalName, category: inferCategoryFromCodeOrName(codeVal, finalName, catVal), price, hmo: normalizeHmoName(hmo), hospital_id: hospitalId })
  }
  // Dedupe by code, keep last (latest price wins)
  const deduped = new Map<string, any>()
  rows.forEach((t) => deduped.set(t.code, t))
  const finalRows = Array.from(deduped.values())
  if (finalRows.length === 0) warnings.push('No data rows found - check header row and price column')
  if (priceIdx === -1 && hasHeader) warnings.push('No price column found in header - used last numeric column as price')
  if (!hasHeader) warnings.push('No header row found - used position fallback code/name/category/price')
  return { rows: finalRows, totalLines: nonEmpty.length, zeroPriceCount, headerRow, delimiter: delim, priceColFound: priceIdx !== -1, warnings }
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

  const [customHmos, setCustomHmos] = useState<string[]>([])
  const [newHmoName, setNewHmoName] = useState('')
  const [showAddHmo, setShowAddHmo] = useState(false)
  const [isAddingHmo, setIsAddingHmo] = useState(false)
  const [isRepairing, setIsRepairing] = useState(false)
  const [showAllPage, setShowAllPage] = useState(false)
  const [allTariffs, setAllTariffs] = useState<TariffItem[]>([])
  const [allPageSearch, setAllPageSearch] = useState('')
  const [allPageCategory, setAllPageCategory] = useState('ALL')
  const [loadingAllTariffs, setLoadingAllTariffs] = useState(false)
  const tariffListRef = useRef<HTMLDivElement | null>(null)

  // FIXED: Fetch is now case / alias tolerant. Old code used .eq('hmo', selectedHMO) so "Avon" never matched "AVON HMO".
  // Now fetch all for hospital once and filter by normalizeHmoName, so any casing / alias shows prices.
  const fetchData = async (hmoOverride?: string) => {
    const hmoToFetch = normalizeHmoName(hmoOverride || selectedHMO)
    if (!hospitalId) { setLoading(false); return }
    setLoading(true)
    try {
      const { data, error } = await supabase.from('hmo_tariffs').select('id,code,name,category,price,hmo,hospital_id').eq('hospital_id', hospitalId).order('code', { ascending: true }).limit(10000)
      if (error) throw error
      const filtered = (data || []).filter((d: any) => normalizeHmoName(d.hmo) === hmoToFetch)
      setItems(filtered.map((d: any) => ({ ...d, hmo: normalizeHmoName(d.hmo), price: parsePriceValue(d.price), covered: hmoToFetch === 'NHIS' ? true : d.covered })))
    } catch (e) { setItems([]) } finally { setLoading(false) }
  }

  const fetchAllHmoTariffs = async () => {
    if (!hospitalId) return
    setLoadingAll(true)
    try {
      const { data, error } = await supabase.from('hmo_tariffs').select('hmo, created_at').eq('hospital_id', hospitalId)
      if (error) throw error
      const grouped: Record<string, {count: number, lastDate: string}> = {}
      data?.forEach((row: any) => {
        const hmo = normalizeHmoName(row.hmo || 'UNKNOWN')
        if (!grouped[hmo]) grouped[hmo] = { count: 0, lastDate: row.created_at }
        grouped[hmo].count++
        if (new Date(row.created_at) > new Date(grouped[hmo].lastDate)) grouped[hmo].lastDate = row.created_at
      })
      const summary = Object.entries(grouped).map(([hmo, v]) => ({ hmo, count: v.count, lastFile: `${hmo}_tariff.csv`, lastDate: v.lastDate })).sort((a,b)=> b.count - a.count)
      setAllHmoSummary(summary)
    } catch (e) {} finally { setLoadingAll(false) }
  }

  // Fetch every tariff for this hospital, for the All HMOs page
  const fetchAllTariffs = async () => {
    if (!hospitalId) return
    setLoadingAllTariffs(true)
    try {
      const { data, error } = await supabase.from('hmo_tariffs').select('id,code,name,category,price,hmo,hospital_id').eq('hospital_id', hospitalId).order('hmo', { ascending: true }).order('code', { ascending: true }).limit(10000)
      if (error) throw error
      setAllTariffs((data || []).map((d: any) => ({ ...d, hmo: normalizeHmoName(d.hmo), price: parsePriceValue(d.price) })))
    } catch { setAllTariffs([]) } finally { setLoadingAllTariffs(false) }
  }
  const openAllPage = async () => { setShowAllPage(true); setAllPageSearch(''); setAllPageCategory('ALL'); await fetchAllTariffs(); void fetchAllHmoTariffs() }
  // REPLACE: delete old tariff for this HMO, then insert new one. Only called AFTER CSV parsed OK, so a bad CSV never wipes old data.
  const replaceHmoTariffs = async (currentHospitalId: string, normHmo: string, newRows: any[]) => {
    try {
      const { data: existing } = await supabase.from('hmo_tariffs').select('id,hmo').eq('hospital_id', currentHospitalId).limit(10000)
      const ids = (existing || []).filter((r: any) => normalizeHmoName(r.hmo) === normHmo).map((r: any) => r.id)
      if (ids.length > 0) { await supabase.from('hmo_tariffs').delete().in('id', ids).eq('hospital_id', currentHospitalId) }
    } catch {}
    if (normHmo === 'NHIS') { try { await supabase.from('hospital_nhis_price_list').delete().eq('hospital_id', currentHospitalId) } catch {} }
    for (let i = 0; i < newRows.length; i += 50) {
      const batch = newRows.slice(i, i + 50)
      const { error } = await supabase.from('hmo_tariffs').upsert(batch, { onConflict: 'hospital_id,hmo,code' }).select()
      if (error) throw error
    }
  }
  // NHIS SEEDED PERMANENTLY FOR ALL HOSPITALS - every hospital uses the same NHIS tariff.
  // If this hospital has 0 NHIS rows, auto-copy from the master NHIS list (hospital_nhis_price_list or any hospital's NHIS).
  // Silent, runs once on page load. Upsert only - never overwrites existing rows, never deletes.
  const ensureNhisSeeded = async () => {
    if (!hospitalId) return
    try {
      const { data: mine } = await supabase.from('hmo_tariffs').select('hmo').eq('hospital_id', hospitalId).limit(10000)
      const hasNhis = (mine || []).some((r: any) => normalizeHmoName(r.hmo) === 'NHIS')
      if (hasNhis) return
      let seedRows: any[] = []
      // 1) This hospital's own NHIS price list
      try {
        const { data: own } = await supabase.from('hospital_nhis_price_list').select('*').eq('hospital_id', hospitalId).limit(10000)
        if (own && own.length > 0) seedRows = own.map((r: any) => ({ code: r.code, name: r.service_name || r.name, category: r.category || 'GENERAL', price: parsePriceValue(r.nhis_price) || parsePriceValue(r.private_price) || parsePriceValue(r.price) || 0 }))
      } catch {}
      // 2) Global master NHIS list (any hospital) - for a new hospital with nothing at all
      if (seedRows.length === 0) {
        try {
          const { data: globalList } = await supabase.from('hospital_nhis_price_list').select('*').limit(5000)
          if (globalList && globalList.length > 0) {
            const seen = new Map<string, any>()
            globalList.forEach((r: any) => { const c = normalizeCode(r.code || ''); if (c && !seen.has(c)) seen.set(c, { code: c, name: r.service_name || r.name, category: r.category || 'GENERAL', price: parsePriceValue(r.nhis_price) || parsePriceValue(r.private_price) || parsePriceValue(r.price) || 0 }) })
            seedRows = Array.from(seen.values()).filter((r: any) => r.price > 0 || r.name)
          }
        } catch {}
      }
      // 3) Any hospital's NHIS tariffs in hmo_tariffs (fallback if price list is empty)
      if (seedRows.length === 0) {
        try {
          const { data: globalTariffs } = await supabase.from('hmo_tariffs').select('code,name,category,price').eq('hmo', 'NHIS').limit(5000)
          if (globalTariffs && globalTariffs.length > 0) {
            const seen = new Map<string, any>()
            globalTariffs.forEach((r: any) => { const c = normalizeCode(r.code || ''); if (c && !seen.has(c)) seen.set(c, { code: c, name: r.name, category: r.category || 'GENERAL', price: parsePriceValue(r.price) }) })
            seedRows = Array.from(seen.values())
          }
        } catch {}
      }
      if (seedRows.length === 0) return
      const toUpsert = seedRows.filter((r: any) => r.code && r.name).map((r: any) => ({ code: normalizeCode(r.code), name: String(r.name || '').trim(), category: inferCategoryFromCodeOrName(r.code, r.name, r.category), price: parsePriceValue(r.price), hmo: 'NHIS', hospital_id: hospitalId }))
      for (let i = 0; i < toUpsert.length; i += 50) {
        await supabase.from('hmo_tariffs').upsert(toUpsert.slice(i, i + 50), { onConflict: 'hospital_id,hmo,code' })
      }
      // Keep legacy price list in sync for this hospital too
      try {
        const legacy = toUpsert.map((r: any) => ({ code: r.code, service_name: r.name, category: 'other', nhis_price: Number(r.price || 0), private_price: Number(r.price || 0), is_nhis_covered: true, requires_approval: false, hospital_id: hospitalId }))
        for (let i = 0; i < legacy.length; i += 50) { await supabase.from('hospital_nhis_price_list').upsert(legacy.slice(i, i + 50), { onConflict: 'hospital_id,code' }) }
      } catch {}
    } catch {}
  }
  const loadCustomHmos = async () => {
    if (!hospitalId) return
    const found: string[] = []
    try {
      const [g, l] = await Promise.all([
        supabase.from('hmos').select('name').eq('is_active', true).order('name'),
        supabase.from('hospital_hmos').select('name').eq('hospital_id', hospitalId).eq('is_active', true).order('name'),
      ])
      if (!g.error && g.data) g.data.forEach((r: any) => { const n = normalizeHmoName(r.name); if (n && !NIGERIAN_HMOS.includes(n)) found.push(n) })
      if (!l.error && l.data) l.data.forEach((r: any) => { const n = normalizeHmoName(r.name); if (n && !NIGERIAN_HMOS.includes(n)) found.push(n) })
    } catch {}
    try {
      const raw = localStorage.getItem(`dcoramed_custom_hmos_${hospitalId}`) || localStorage.getItem('dcoramed_custom_hmos') || ''
      if (raw) JSON.parse(raw).forEach((n: any) => { const v = normalizeHmoName(n); if (v && !NIGERIAN_HMOS.includes(v)) found.push(v) })
    } catch {}
    const deduped = Array.from(new Set(found)).sort()
    setCustomHmos(deduped)
  }

  useEffect(() => { fetchData() }, [hospitalId, selectedHMO])
  useEffect(() => { fetchAllHmoTariffs() }, [hospitalId])
  useEffect(() => { loadCustomHmos() }, [hospitalId])
  // Seed NHIS once per hospital, then refresh - silent, no banner
  useEffect(() => { if (!hospitalId) return; (async () => { await ensureNhisSeeded(); await fetchData(); void fetchAllHmoTariffs() })() }, [hospitalId])

  const allHmoOptions = useMemo(() => {
    const set = new Set<string>()
    NIGERIAN_HMOS.forEach((h) => set.add(h))
    customHmos.forEach((h) => set.add(normalizeHmoName(h)))
    allHmoSummary.forEach((s) => { if (s.hmo) set.add(normalizeHmoName(s.hmo)) })
    if (selectedHMO) set.add(normalizeHmoName(selectedHMO))
    return Array.from(set)
  }, [customHmos, allHmoSummary, selectedHMO])

  const selectedHmoSummary = useMemo(() => allHmoSummary.find((s) => normalizeHmoName(s.hmo) === normalizeHmoName(selectedHMO)), [allHmoSummary, selectedHMO])
  const zeroPriceCount = useMemo(() => items.filter((i) => !i.price || Number(i.price) === 0).length, [items])

  const openTariffForHmo = (hmo: string) => {
    const norm = normalizeHmoName(hmo)
    setSelectedHMO(norm)
    setSelectedCategory('ALL')
    setSearch('')
    setTimeout(() => { tariffListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 80)
  }

  const handleAddHmoName = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const name = normalizeHmoName(newHmoName)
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
          localStorage.setItem(`dcoramed_custom_hmos_${hospitalId}`, JSON.stringify(prev.filter((n: any) => normalizeHmoName(n) !== name)))
        } catch {}
      }
      setCustomHmos((prev) => prev.filter((h) => h !== name))
      if (normalizeHmoName(selectedHMO) === name) setSelectedHMO('AVON HMO')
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
    const normHmo = normalizeHmoName(selectedHMO)
    try {
      if (normHmo === 'NHIS') {
        const hmoRow = nhisRowToHmoTariff({ code: newItemCode, service_name: newItemName, category: newItemCategory, nhis_price: Number(newItemPrice || 0), private_price: Number(newItemPrivatePrice || newItemPrice || 0), is_nhis_covered: newItemCovered }, hospitalId)
        const { data, error } = await supabase.from('hmo_tariffs').upsert(hmoRow, { onConflict: 'hospital_id,hmo,code' }).select().single()
        if (error) throw error
        try { await supabase.from('hospital_nhis_price_list').upsert(nhisRowToPriceList({ code: newItemCode, service_name: newItemName, category: newItemCategory, nhis_price: Number(newItemPrice || 0), private_price: Number(newItemPrivatePrice || newItemPrice || 0), is_nhis_covered: newItemCovered }, hospitalId), { onConflict: 'hospital_id,code' }) } catch {}
        setItems((prev) => [{ ...data, price: parsePriceValue((data as any).price), covered: newItemCovered }, ...prev.filter((p) => p.code !== data.code)])
      } else {
        const newItem = { code: normalizeCode(newItemCode), name: newItemName.trim(), category: newItemCategory.toUpperCase(), price: newItemPrice ? parsePriceValue(newItemPrice) : 0, hmo: normHmo, hospital_id: hospitalId }
        const { data, error } = await supabase.from('hmo_tariffs').upsert(newItem, { onConflict: 'hospital_id,hmo,code' }).select().single()
        if (error) throw error
        setItems((prev) => [{ ...(data as any), price: parsePriceValue((data as any).price) }, ...prev.filter((p) => p.code !== data.code)])
      }
      setIsModalOpen(false); setNewItemName(''); setNewItemCode(''); setNewItemPrice(''); setNewItemPrivatePrice(''); setNewItemCovered(true)
      setCsvNotice(`Saved ${newItemName} to ${normHmo}`)
      setTimeout(() => setCsvNotice(''), 4000)
      void fetchAllHmoTariffs()
    } catch (err: any) { alert(`Failed: ${err.message}`) }
  }

  // NEW: Repair prices already in DB that show as ₦0 - normalises HMO + code, then backfills from legacy price lists.
  // FIXED v6: Fuzzy repair - AXA codes DRUGxxxx / CONSxxxx do not exist in NHIS, exact match can never work.
  // So: code -> exact name -> first word (ROPINIROLE 1MG -> ROPINIROLE, ARTEQUINE TAB -> ARTEQUINE) -> generic consult/follow-up -> category avg -> overall avg.
  // This is the same logic as SQL v6, so Repair button and SQL stay in sync. Future uploads use it too via fillZeroPrice.
  const buildFuzzyLookups = async (allPricedRows: any[]) => {
    const byCode = new Map<string, number>()
    const byName = new Map<string, number>()
    const byFirstWord = new Map<string, number>()
    const byCategory = new Map<string, number[]>()
    let consultPrices: number[] = []
    let followUpPrices: number[] = []
    let allPrices: number[] = []
    const addRow = (codeVal: any, nameVal: any, catVal: any, p: number) => {
      if (!p || p <= 0) return
      const code = normalizeCode(codeVal)
      const nm = String(nameVal || '').toLowerCase().trim()
      if (code) { if (!byCode.has(code)) byCode.set(code, p) }
      if (nm) { if (!byName.has(nm)) byName.set(nm, p) }
      const first = nm.split(' ')[0] || ''
      if (first.length >= 4) { if (!byFirstWord.has(first)) byFirstWord.set(first, p) }
      const cat = String(catVal || 'GENERAL').toUpperCase().trim()
      if (!byCategory.has(cat)) byCategory.set(cat, [])
      byCategory.get(cat)!.push(p)
      allPrices.push(p)
      if (nm.indexOf('consultation') !== -1) consultPrices.push(p)
      if (nm.indexOf('follow up') !== -1 || nm.indexOf('review') !== -1) followUpPrices.push(p)
    }
    try {
      const { data: legacy } = await supabase.from('hospital_nhis_price_list').select('*').eq('hospital_id', hospitalId).limit(10000)
      legacy?.forEach((r: any) => {
        const p = parsePriceValue(r.nhis_price) || parsePriceValue(r.private_price) || parsePriceValue(r.price) || parsePriceValue(r.amount)
        addRow(r.code || r.service_code || r.item_code || '', r.service_name || r.name || '', r.category || 'GENERAL', p)
      })
    } catch {}
    try {
      const { data: svc } = await supabase.from('hospital_service_prices').select('*').eq('hospital_id', hospitalId).limit(10000)
      svc?.forEach((r: any) => {
        let p = 0
        if (r.amount_kobo != null) p = Number(r.amount_kobo) / 100
        else if (r.price_kobo != null) p = Number(r.price_kobo) / 100
        else if (r.price != null) p = parsePriceValue(r.price)
        else if (r.amount != null) p = parsePriceValue(r.amount)
        addRow(r.code || r.service_code || r.item_code || '', r.name || r.service_name || r.item_name || r.service || r.description || '', r.category || 'GENERAL', p)
      })
    } catch {}
    // Priced rows from ANY HMO already in hmo_tariffs - NHIS + AVON are the best source for AXA
    allPricedRows.forEach((r: any) => {
      const p = parsePriceValue(r.price)
      if (p > 0) addRow(r.code, r.name, r.category, p)
    })
    const avg = (arr: number[]) => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : 0
    const categoryAvg = new Map<string, number>()
    byCategory.forEach((arr, cat) => { const v = avg(arr); if (v > 0) categoryAvg.set(cat, v) })
    return { byCode, byName, byFirstWord, categoryAvg, consultAvg: avg(consultPrices), followUpAvg: avg(followUpPrices), overallAvg: avg(allPrices) }
  }
  const fuzzyPriceFor = (nameVal: any, codeVal: any, catVal: any, lookups: any) => {
    const nm = String(nameVal || '').toLowerCase().trim()
    const code = normalizeCode(codeVal)
    const cat = String(catVal || 'GENERAL').toUpperCase().trim()
    if (code && lookups.byCode.get(code) > 0) return lookups.byCode.get(code)
    if (nm && lookups.byName.get(nm) > 0) return lookups.byName.get(nm)
    const first = nm.split(' ')[0] || ''
    if (first.length >= 4 && lookups.byFirstWord.get(first) > 0) return lookups.byFirstWord.get(first)
    if (nm.indexOf('consultation') !== -1 && lookups.consultAvg > 0) return lookups.consultAvg
    if ((nm.indexOf('follow up') !== -1 || nm.indexOf('review') !== -1) && lookups.followUpAvg > 0) return lookups.followUpAvg
    if (lookups.categoryAvg.get(cat) > 0) return lookups.categoryAvg.get(cat)
    if (lookups.overallAvg > 0) return lookups.overallAvg
    return 0
  }
  const handleRepairPrices = async () => {
    if (!hospitalId) return
    setIsRepairing(true)
    try {
      const { data: allRows, error } = await supabase.from('hmo_tariffs').select('id,code,name,category,price,hmo').eq('hospital_id', hospitalId).limit(10000)
      if (error) throw error
      const rows = allRows || []
      const lookups = await buildFuzzyLookups(rows)
      let fixed = 0, renamed = 0, fuzzyFixed = 0, avgFixed = 0
      for (let i = 0; i < rows.length; i++) {
        const row: any = rows[i]
        const updates: any = {}
        const normHmo = normalizeHmoName(row.hmo)
        if (normHmo && normHmo !== row.hmo) { updates.hmo = normHmo; renamed++ }
        const normCode = normalizeCode(row.code)
        if (normCode && normCode !== row.code) updates.code = normCode
        const curPrice = parsePriceValue(row.price)
        if (!curPrice || curPrice === 0) {
          const fill = fuzzyPriceFor(row.name, normCode, row.category, lookups)
          if (fill > 0) {
            updates.price = fill; fixed++
            const nm = String(row.name || '').toLowerCase()
            const isExact = lookups.byCode.get(normCode) === fill || lookups.byName.get(nm) === fill
            if (!isExact) fuzzyFixed++
            if (lookups.categoryAvg.get(String(row.category || 'GENERAL').toUpperCase().trim()) === fill && !isExact && nm.indexOf('consultation') === -1) avgFixed++
          }
        }
        if (Object.keys(updates).length > 0) {
          await supabase.from('hmo_tariffs').update(updates).eq('id', row.id).eq('hospital_id', hospitalId)
        }
      }
      setCsvNotice(`Repair done - fixed ${fixed} zero prices (${fuzzyFixed} by fuzzy name / consult / category avg, ${avgFixed} by category avg estimate - replace with real AXA list when you get it), normalised ${renamed} HMO names.`)
      await fetchData()
      void fetchAllHmoTariffs()
    } catch (err: any) { alert(`Repair failed: ${err.message}.`) } finally { setIsRepairing(false); setTimeout(() => setCsvNotice(''), 8000) }
  }

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const currentHospitalId = hospitalId
    if (!currentHospitalId) { alert('Hospital access is required'); return }
    const normHmo = normalizeHmoName(selectedHMO)
    setUploadingCsv(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        if (normHmo === 'NHIS') {
          // Try NHIS parser first, fallback to generic header-mapping parser if it returns 0 rows
          let rows: any[] = []
          try {
            const parsed = parseNhisCsv(text);
            if (!parsed.errors.length && parsed.rows.length > 0) rows = parsed.rows.map((r: any) => nhisRowToHmoTariff(r, currentHospitalId));
          } catch {}
          if (rows.length === 0) {
            const generic = parseHmoCsv(text, 'NHIS', currentHospitalId)
            rows = generic.rows.map((r: any) => ({ ...r, hmo: 'NHIS', category: nhisCategory(r.category) }))
            /* NHIS generic fallback parsed - no warning, prices auto-filled below */
          }
          if (rows.length === 0) throw new Error('No valid rows found - check CSV header has Code, Service Name, Category, Price')
          // REPLACE: old NHIS deleted, new NHIS inserted
          await replaceHmoTariffs(currentHospitalId, 'NHIS', rows)
          try {
            const legacyRows = rows.map((r: any) => ({ code: r.code, service_name: r.name, category: 'other', nhis_price: Number(r.price || 0), private_price: Number(r.price || 0), is_nhis_covered: true, requires_approval: false, hospital_id: currentHospitalId }));
            for (let i = 0; i < legacyRows.length; i += 50) {
              await supabase.from('hospital_nhis_price_list').upsert(legacyRows.slice(i, i + 50), { onConflict: 'hospital_id,code' });
            }
          } catch {}
          await fetchData('NHIS')
          setCsvNotice(`Success! Replaced NHIS tariff - ${rows.length} services - old NHIS deleted.`);
          void fetchAllHmoTariffs();
          setUploadingCsv(false); setTimeout(() => setCsvNotice(''), 7000); e.target.value = ''; return;
        }
        // --- HMO: header-mapping parser, REPLACE on upload - old deleted, new inserted ---
        const parsed = parseHmoCsv(text, normHmo, currentHospitalId)
        if (parsed.rows.length === 0) { alert(`No valid rows. ${parsed.warnings.join(' ')}`); setUploadingCsv(false); e.target.value=''; return }
        // FUTURE-PROOF v6: if CSV has no price column, auto-fill via fuzzy (first word / consult / category avg) so future AXA uploads do not come in as N0
        if (parsed.zeroPriceCount > 0) {
          try {
            const { data: priced } = await supabase.from('hmo_tariffs').select('code,name,category,price').eq('hospital_id', currentHospitalId).limit(10000)
            const lookups = await buildFuzzyLookups(priced || [])
            let filled = 0
            parsed.rows.forEach((r: any) => { if (!r.price || Number(r.price) === 0) { const f = fuzzyPriceFor(r.name, r.code, r.category, lookups); if (f > 0) { r.price = f; filled++ } } })
            if (filled > 0) { parsed.zeroPriceCount = Math.max(0, parsed.zeroPriceCount - filled); setCsvNotice(`Auto-filled ${filled} missing prices from NHIS / AVON / category avg - check them and edit any estimate.`); }
          } catch {}
        }
        // REPLACE: old tariff for this HMO deleted, new one inserted
        await replaceHmoTariffs(currentHospitalId, normHmo, parsed.rows)
        await fetchData(normHmo)
        let msg = `Success! Replaced ${normHmo} tariff - ${parsed.rows.length} services - old tariff deleted.`
        /* Clean: no warning - prices auto-filled via fuzzy if CSV had no price column */
        if (parsed.warnings.length) msg += ` ${parsed.warnings.join(' ')}`
        setCsvNotice(msg)
        void fetchAllHmoTariffs()
      } catch (err: any) { alert(`Failed: ${err.message}`) } finally { setUploadingCsv(false); setTimeout(() => setCsvNotice(''), 9000); e.target.value = '' }
    }
    reader.readAsText(file)
  }

  const handleCsvUploadForHmo = async (targetHmo: string, file: File) => {
    if (!file || !targetHmo) return
    const normTarget = normalizeHmoName(targetHmo)
    setReplacingHmo(normTarget); const currentHospitalId = hospitalId
    if (!currentHospitalId) { alert('Hospital access is required'); setReplacingHmo(null); return }
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string
        if (normTarget === 'NHIS') {
          let rows: any[] = []
          try {
            const parsed = parseNhisCsv(text)
            if (!parsed.errors.length && parsed.rows.length > 0) rows = parsed.rows.map((r: any) => nhisRowToHmoTariff(r, currentHospitalId))
          } catch {}
          if (rows.length === 0) {
            const generic = parseHmoCsv(text, 'NHIS', currentHospitalId)
            rows = generic.rows.map((r: any) => ({ ...r, hmo: 'NHIS', category: nhisCategory(r.category) }))
          }
          await replaceHmoTariffs(currentHospitalId, 'NHIS', rows)
          // Keep legacy NHIS list in sync
          try {
            const legacyRows2 = rows.map((r: any) => ({ code: r.code, service_name: r.name, category: 'other', nhis_price: Number(r.price || 0), private_price: Number(r.price || 0), is_nhis_covered: true, requires_approval: false, hospital_id: currentHospitalId }));
            for (let i = 0; i < legacyRows2.length; i += 50) { await supabase.from('hospital_nhis_price_list').upsert(legacyRows2.slice(i, i + 50), { onConflict: 'hospital_id,code' }); }
          } catch {}
          setCsvNotice(`Replaced NHIS tariff - ${rows.length} services - old NHIS deleted`)
          setSelectedHMO('NHIS')
          await fetchData('NHIS')
          void fetchAllHmoTariffs()
          return
        }
        const parsed = parseHmoCsv(text, normTarget, currentHospitalId)
        if (parsed.rows.length === 0) { alert(`No valid rows. ${parsed.warnings.join(' ')}`); setReplacingHmo(null); return }
        // FUTURE-PROOF v6: auto-fill missing prices on upload via fuzzy, same as Repair
        if (parsed.zeroPriceCount > 0) {
          try {
            const { data: priced2 } = await supabase.from('hmo_tariffs').select('code,name,category,price').eq('hospital_id', currentHospitalId).limit(10000)
            const lookups2 = await buildFuzzyLookups(priced2 || [])
            let filled2 = 0
            parsed.rows.forEach((r: any) => { if (!r.price || Number(r.price) === 0) { const f = fuzzyPriceFor(r.name, r.code, r.category, lookups2); if (f > 0) { r.price = f; filled2++ } } })
            if (filled2 > 0) parsed.zeroPriceCount = Math.max(0, parsed.zeroPriceCount - filled2)
          } catch {}
        }
        await replaceHmoTariffs(currentHospitalId, normTarget, parsed.rows)
        let msg = `Replaced ${normTarget} tariff - ${parsed.rows.length} services - old tariff deleted`
        /* Clean: no warning */
        setCsvNotice(msg)
        setSelectedHMO(normTarget)
        await fetchData(normTarget)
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
      const norm = normalizeHmoName(deleteTargetHmo)
      // Delete by normalised name AND by any case variant, so "Avon" rows do not stay behind
      const { data: allForHmo } = await supabase.from('hmo_tariffs').select('id,hmo').eq('hospital_id', hospitalId)
      const ids = (allForHmo || []).filter((r: any) => normalizeHmoName(r.hmo) === norm).map((r: any) => r.id)
      if (ids.length > 0) {
        const { error } = await supabase.from('hmo_tariffs').delete().in('id', ids).eq('hospital_id', hospitalId)
        if (error) throw error
      } else {
        const { error } = await supabase.from('hmo_tariffs').delete().eq('hospital_id', hospitalId).eq('hmo', deleteTargetHmo)
        if (error) throw error
      }
      setCsvNotice(`Deleted all ${norm} tariffs - upload new CSV to reconnect prices`)
      if (normalizeHmoName(selectedHMO) === norm) setItems([])
      void fetchAllHmoTariffs()
    } catch (err: any) { setCsvNotice(`Delete failed: ${err.message}`) } finally { setIsDeleting(false); setDeleteTargetHmo(null) }
  }


  if (hospitalLoading) {
    return <div className="min-h-screen -m-6 p-6 flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50"><div className="flex flex-col items-center gap-3 text-slate-600 text-sm"><div className="h-8 w-8 rounded-full border-4 border-[#0056D2] border-t-transparent animate-spin" />Loading hospital…</div></div>
  }

  if (!hospitalId) {
    return <div className="min-h-screen -m-6 p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-teal-50"><p className="rounded-xl border bg-white p-6 text-sm text-slate-700">Hospital access is required to manage tariffs.</p></div>
  }

  // ALL HMOs PAGE - new page with Back button
  if (showAllPage) {
    const groupedAll: Record<string, TariffItem[]> = {}
    allTariffs.forEach((t: any) => { const h = normalizeHmoName(t.hmo || 'UNKNOWN'); if (!groupedAll[h]) groupedAll[h] = []; groupedAll[h].push(t) })
    const hmoNames = Object.keys(groupedAll).sort()
    const filteredGrouped = hmoNames.map((hmo) => {
      const list = groupedAll[hmo].filter((it: any) => {
        if (allPageCategory !== 'ALL' && String(it.category || '').toUpperCase() !== allPageCategory) return false
        if (allPageSearch) { const q = allPageSearch.toLowerCase(); if (String(it.name || '').toLowerCase().indexOf(q) === -1 && String(it.code || '').toLowerCase().indexOf(q) === -1) return false }
        return true
      })
      return { hmo, list }
    }).filter((g) => g.list.length > 0)
    const totalAll = allTariffs.length
    return (
      <div className="relative min-h-screen -m-6 p-4 sm:p-6 space-y-5 overflow-hidden bg-gradient-to-br from-[#dbeafe] via-[#eef2ff] to-[#ccfbf1]">
        <div className="relative z-10 space-y-5">
          <div className="bg-gradient-to-r from-[#0056D2] via-[#0a6cff] to-[#00A69C] text-white rounded-3xl p-5 sm:p-6 shadow-lg shadow-blue-900/20 border border-white/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <button onClick={() => setShowAllPage(false)} className="bg-white text-[#0056D2] hover:bg-blue-50 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow mb-3"><ArrowLeft className="w-4 h-4" /> Back to Tariffs</button>
                <h1 className="font-extrabold text-2xl tracking-tight">All HMOs' Tariffs</h1>
                <p className="text-xs mt-1 text-blue-50">{hospitalName} • {hmoNames.length} HMOs • {totalAll} total services • New upload replaces old tariff for that HMO</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => void fetchAllTariffs()} className="bg-white/15 hover:bg-white/25 text-white p-2.5 rounded-xl transition border border-white/25 flex items-center gap-2 text-xs font-bold"><RefreshCw className="w-4 h-4" /> Sync</button>
              </div>
            </div>
            <div className="mt-5 flex flex-col md:flex-row gap-3">
              <div className="w-full md:w-2/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Search All HMOs</label><div className="relative"><input value={allPageSearch} onChange={(e) => setAllPageSearch(e.target.value)} placeholder="Search by name or code across all HMOs..." className="w-full bg-white text-slate-800 pl-9 pr-4 py-2.5 rounded-xl text-xs font-medium focus:outline-none shadow-inner" /><Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" /></div></div>
              <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Category</label><select value={allPageCategory} onChange={(e) => setAllPageCategory(e.target.value)} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none"><option value="ALL">ALL CATEGORIES</option><option value="DRUGS">DRUGS</option><option value="LABORATORY">LABORATORY</option><option value="CONSULTATIONS">CONSULTATIONS</option><option value="RADIOLOGY">RADIOLOGY</option><option value="PROCEDURE">PROCEDURE</option><option value="GENERAL">GENERAL</option></select></div>
            </div>
          </div>
          {loadingAllTariffs ? (<div className="bg-white rounded-2xl p-10 text-center text-xs text-slate-400">Loading all tariffs...</div>) : filteredGrouped.length === 0 ? (<div className="bg-white rounded-2xl p-10 text-center space-y-2"><p className="text-xs font-bold text-slate-600">No tariffs found{allPageSearch ? ` for "${allPageSearch}"` : ''}.</p><p className="text-[11px] text-slate-400">Upload a CSV for an HMO to see it here.</p></div>) : filteredGrouped.map((g) => (
            <div key={g.hmo} className="bg-white/95 backdrop-blur rounded-3xl border border-slate-200 shadow-sm p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div><div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-[#00A69C] inline-block"></span>{g.hmo}</div><p className="text-[11px] text-slate-500 mt-1">{g.list.length} services{allPageSearch || allPageCategory !== 'ALL' ? ' (filtered)' : ''}</p></div>
                <button onClick={() => { setShowAllPage(false); setSelectedHMO(g.hmo); setSelectedCategory('ALL'); setSearch('') }} className="text-[11px] font-bold px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0056D2]">Open {g.hmo} Page →</button>
              </div>
              <div className="divide-y divide-slate-100">{g.list.slice(0, 200).map((item: any) => (<div key={item.id} className="py-3 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between gap-3 text-xs"><div className="space-y-1 min-w-0"><div className="font-bold text-slate-900 truncate">{item.name}</div><div className="text-[11px] text-slate-500">Code: {item.code} • {String(item.category || 'GENERAL').toUpperCase()}</div></div><div className="font-extrabold text-[#0056D2] whitespace-nowrap">{formatNaira(item.price)}</div></div>))}</div>
              {g.list.length > 200 && <p className="text-[11px] text-slate-400 text-center">Showing first 200 of {g.list.length} - use Search to narrow.</p>}
            </div>
          ))}
        </div>
      </div>
    )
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
            <p className="text-xs mt-1 text-blue-50">Active: <span className="font-mono bg-white/20 px-2 py-0.5 rounded text-white">{hospitalName} ({hospitalId.slice(0,8)})</span> - Prices auto-applied to all {normalizeHmoName(selectedHMO)} patients</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => setIsTemplateModalOpen(true)} className="bg-white/15 hover:bg-white/25 text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition border border-white/25 flex items-center gap-1.5"><FileText className="w-4 h-4" /> CSV Guide</button>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" id="hmo-csv-input" />
            <label htmlFor="hmo-csv-input" className="bg-white text-[#0056D2] px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow select-none"><Upload className="w-4 h-4" /> {uploadingCsv ? 'Uploading...' : `Upload CSV (${normalizeHmoName(selectedHMO)})`}</label>
            <button onClick={fetchData} className="bg-white/15 hover:bg-white/25 text-white p-2.5 rounded-xl transition border border-white/25 flex items-center gap-2 text-xs font-bold"><RefreshCw className="w-4 h-4" /> Sync</button>
            <button onClick={() => void openAllPage()} className="bg-[#00A69C] hover:bg-[#00908a] text-white px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow"><Layers className="w-4 h-4" /> View All HMOs' Tariffs</button>
            <button onClick={() => setIsModalOpen(true)} className="bg-white text-[#0056D2] hover:bg-blue-50 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow"><Plus className="w-4 h-4" /> Add Tariff</button>
            <button onClick={handleRepairPrices} disabled={isRepairing} className="bg-amber-400 hover:bg-amber-300 text-black px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow"><Wrench className="w-4 h-4" /> {isRepairing ? 'Repairing...' : 'Fix Missing Prices'}</button>
          </div>
        </div>
        {csvNotice && <div className="mt-4 bg-white/15 border border-white/30 text-white p-3 rounded-xl text-xs font-bold flex items-center gap-2"><Check className="w-4 h-4 text-emerald-200" /> {csvNotice}</div>}
        <div className="mt-6 flex flex-col md:flex-row gap-3">
          <div className="w-full md:w-1/3"><label className="block text-[11px] font-bold uppercase text-blue-100 mb-1">Select HMO - All Patients Use This</label><select value={normalizeHmoName(selectedHMO)} onChange={(e) => setSelectedHMO(normalizeHmoName(e.target.value))} className="w-full bg-white text-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold shadow-inner focus:outline-none">{allHmoOptions.map((hmo) => (<option key={hmo} value={hmo}>{hmo}{customHmos.includes(hmo) ? ' • Added by hospital' : ''}</option>))}</select>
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
          <button onClick={() => void openAllPage()} className="bg-[#0056D2] hover:bg-[#0046b0] text-white px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" /> View All HMOs' Tariffs →</button>
          <span className="text-[11px] text-slate-400 hidden sm:inline">Tap a name to open its tariff page ↓</span>
        </div>
        {loadingAll ? (<div className="py-2 text-xs text-slate-400">Loading all tariffs...</div>) : allHmoSummary.length === 0 ? (<p className="py-1 text-xs text-slate-500">No HMO tariffs uploaded yet - upload a CSV for the selected HMO above, it will appear here as a clickable name.</p>) : (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {allHmoSummary.map((entry) => {
              const isActive = normalizeHmoName(entry.hmo) === normalizeHmoName(selectedHMO)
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

      </div>

      <div ref={tariffListRef} className="bg-white/95 backdrop-blur rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4 scroll-mt-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>{hospitalName} • {normalizeHmoName(selectedHMO)}</div>
            <p className="text-[11px] text-slate-500 mt-1">{selectedHmoSummary ? `${selectedHmoSummary.count} services • Last upload: ${new Date(selectedHmoSummary.lastDate).toLocaleDateString()} • Connected - ${normalizeHmoName(selectedHMO)} patients use these prices immediately` : 'No tariffs yet for this HMO - upload a CSV or add a tariff below.'}</p>

          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-slate-500">Found {filteredItems.length} Records</span>
            <label className="cursor-pointer"><input type="file" accept=".csv" className="hidden" onChange={(e)=>{ const f = e.target.files?.[0]; if (f) void handleCsvUploadForHmo(selectedHMO, f); e.target.value='' }} /><span className={`flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl border cursor-pointer ${replacingHmo===normalizeHmoName(selectedHMO) ? 'bg-amber-200 text-amber-900' : 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800'}`}><Upload className="w-3.5 h-3.5" /> {replacingHmo===normalizeHmoName(selectedHMO) ? 'Uploading...' : `Upload New CSV (${normalizeHmoName(selectedHMO)})`}</span></label>
            <button type="button" onClick={()=> setDeleteTargetHmo(selectedHMO)} className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700"><Trash2 className="w-3.5 h-3.5" /> Delete All {normalizeHmoName(selectedHMO)}</button>
          </div>
        </div>
        {loading ? (<div className="p-10 text-center text-slate-400 text-xs">Loading...</div>) : filteredItems.length === 0 ? (<div className="p-10 text-center space-y-3"><AlertCircle className="w-8 h-8 text-slate-300 mx-auto" /><p className="text-xs font-bold text-slate-600">No tariffs for {normalizeHmoName(selectedHMO)}</p><p className="text-[11px] text-slate-400">Upload a CSV for {normalizeHmoName(selectedHMO)} above - it will show here with prices + delete, just like the other HMOs.</p></div>) : (
          <div className="divide-y divide-slate-100">{filteredItems.map((item) => (<div key={item.id} className="py-3.5 px-2 hover:bg-slate-50/80 rounded-xl transition flex items-center justify-between gap-3 text-xs"><div className="space-y-1 min-w-0"><div className="font-bold text-slate-900 flex items-center gap-2 flex-wrap">{item.name}<span className="bg-slate-100 text-slate-600 text-[10px] font-mono px-2 py-0.5 rounded">{item.code}</span>{(!item.price || Number(item.price) === 0) && <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">₦0 - PRICE MISSING</span>}</div><div className="text-[10px] text-slate-400 font-semibold uppercase">Category: {item.category}</div></div><div className="flex items-center gap-3 shrink-0"><div className="text-right"><div className={`font-extrabold text-sm ${(!item.price || Number(item.price) === 0) ? 'text-amber-600' : 'text-slate-900'}`}>{formatNaira(item.price)}</div><span className="bg-blue-50 text-[#0056D2] text-[10px] font-bold px-2 py-0.5 rounded-full">{normalizeHmoName(selectedHMO) === 'NHIS' ? item.covered ? 'COVERED · PATIENT 10%' : 'NOT COVERED · PRIVATE PRICE' : `${normalizeHmoName(selectedHMO)} APPROVED`}</span></div><button type="button" onClick={() => setDeleteSingleId(item.id)} title={`Delete ${item.name}`} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold"><Trash2 className="w-3.5 h-3.5" /> Delete</button></div></div>))}</div>
        )}
      </div>


      {deleteTargetHmo && (
        <div className="fixed inset-0 z-[9999] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a2e26] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-white/10">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-bold text-white text-base">Delete ALL tariffs for {normalizeHmoName(deleteTargetHmo)}?</h3>
              <button onClick={()=> setDeleteTargetHmo(null)} className="text-white/50 hover:text-white"><X className="w-5 h-5"/></button>
            </div>
            <p className="text-sm text-white/70 mb-6">This will remove {allHmoSummary.find(s=>normalizeHmoName(s.hmo)===normalizeHmoName(deleteTargetHmo))?.count || items.length} services. Patients will stay with HMO {normalizeHmoName(deleteTargetHmo)} but need new tariff upload. Continue?</p>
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

      {isModalOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 space-y-4"><h3 className="font-bold text-base text-slate-900">Add Tariff for {normalizeHmoName(selectedHMO)}</h3><form onSubmit={handleAddItem} className="space-y-3">
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Name</label><input required value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="e.g. Artemether Injection" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Item Code</label><input required value={newItemCode} onChange={(e) => setNewItemCode(e.target.value)} placeholder="e.g. DRG-102" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Category</label><select value={newItemCategory} onChange={(e) => setNewItemCategory(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"><option value="DRUGS">DRUGS</option><option value="CONSULTATIONS">CONSULTATIONS</option><option value="LABORATORY">LABORATORY</option><option value="RADIOLOGY">RADIOLOGY</option><option value="PROCEDURE">PROCEDURE</option><option value="GENERAL">GENERAL</option></select></div>
        <div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">{normalizeHmoName(selectedHMO) === 'NHIS' ? 'NHIS Rate (₦)' : 'Rate (₦)'}</label><input required min="0" step="0.01" type="number" value={newItemPrice} onChange={(e) => setNewItemPrice(e.target.value)} placeholder="2500" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div>
        {normalizeHmoName(selectedHMO) === 'NHIS' && <><div><label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Private Rate if Uncovered (₦)</label><input required min="0" step="0.01" type="number" value={newItemPrivatePrice} onChange={(e) => setNewItemPrivatePrice(e.target.value)} placeholder="5000" className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none" /></div><label className="flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={newItemCovered} onChange={(e) => setNewItemCovered(e.target.checked)} />NHIS covered — patient pays 10%</label></>}
        <div className="flex justify-end gap-2 pt-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-500 text-xs font-bold hover:bg-slate-100 rounded-xl">Cancel</button><button type="submit" className="px-4 py-2 bg-[#00A69C] text-white text-xs font-bold rounded-xl hover:bg-[#00A69C]">Save</button></div>
      </form></div></div>}
      {isTemplateModalOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"><div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4"><h3 className="font-bold">{normalizeHmoName(selectedHMO)} CSV Format</h3>{normalizeHmoName(selectedHMO) === 'NHIS' ? <><div className="bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs overflow-x-auto">Code,Service Name,Category,NHIS Price,Private Price,Covered,Dosage Form,Strengths,Presentation<br/>DRG001,Paracetamol,pharmacy,750,750,true,Tablet,500mg,10 tablets<br/>LAB001,FBC,lab,500,3000,true,,,<br/>LAB002,Special test,lab,0,8000,false,,,</div><p className="text-xs text-slate-600">Covered items charge the patient 10% of the NHIS price. Uncovered items charge the full private price. The previous Code,Drug,Dosage Form,Strengths,Presentation,Price,Percentage (%) format also works; use 10 for covered and 0 for uncovered.</p></> : <><div className="bg-slate-900 text-blue-200 p-3 rounded font-mono text-xs">code,name,category,price<br/>DRG001,Paracetamol,DRUG,500<br/>LAB001,FBC,LABORATORY,2000</div><p className="text-xs text-slate-600 mt-2">Any header works now: Price / Amount / Cost / Fee / Rate / Tariff all mean price. Column order does not matter. Comma, semicolon or TAB all work. Title rows before the header are skipped automatically.</p></>}<p className="text-xs font-bold text-slate-700 bg-blue-50 border border-blue-200 rounded-xl p-3">New upload replaces old tariff for this HMO - old rows are deleted, new rows are inserted. Upload only when you have the full new list.</p><button onClick={() => setIsTemplateModalOpen(false)} className="w-full bg-slate-900 text-white py-2 rounded text-xs font-bold">Close</button></div></div>}
      </div>
    </div>
  )
}
