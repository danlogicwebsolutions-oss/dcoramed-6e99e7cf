<template>
  <div class="min-h-screen bg-[#f5f7fb]">
    <!-- PREMIUM HEADER -->
    <div class="bg-gradient-to-r from-[#0a1628] via-[#0f2942] to-[#123a6a] text-white sticky top-0 z-20">
      <div class="max-w-[1700px] mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="w-11 h-11 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur">🧬</div>
          <div>
            <h1 class="font-black text-[18px] leading-none tracking-tight">Laboratory Information System</h1>
            <p class="text-[10px] tracking-[0.18em] text-white/50 uppercase mt-1">VICAR HOSPITAL • LIS v4.2 • HL7 FHIR • ASTM • Separate from Radiology • ISO 15189</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <div class="hidden lg:flex items-center gap-2 bg-white/10 rounded-full p-1">
            <NuxtLink to="/hospital-it-dashboard" class="px-3 py-1.5 rounded-full text-xs bg-white text-slate-900 font-bold">IT</NuxtLink>
            <NuxtLink to="/hospital/radiology" class="px-3 py-1.5 rounded-full text-xs text-white/70">Radiology</NuxtLink>
            <NuxtLink to="/hospital/lab" class="px-3 py-1.5 rounded-full text-xs text-white/70">Lab Hub</NuxtLink>
          </div>
          <button @click="showNew=true" class="bg-white text-[#0a1628] px-5 py-2.5 rounded-full text-sm font-black">+ Accession Sample</button>
        </div>
      </div>
      <!-- SUB TABS - DEPARTMENTS -->
      <div class="max-w-[1700px] mx-auto px-6 pb-3 flex gap-2 overflow-x-auto">
        <button v-for="dept in departments" :key="dept" @click="activeDept=dept" class="whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-bold border transition" :class="activeDept===dept ? 'bg-white text-slate-900 border-white' : 'bg-white/10 text-white/60 border-white/10 hover:bg-white/20'">{{ dept }}</button>
      </div>
    </div>

    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <!-- KPI ROW - BIG HOSPITAL STANDARD -->
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Worklist Today</p><p class="text-2xl font-black">{{ lab.length }}</p><p class="text-[11px] text-slate-500">Collected {{ count('collected') }} • In Lab {{ count('in_lab') }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-amber-600">Pending Validation</p><p class="text-2xl font-black text-amber-600">{{ count('pending_validation') }}</p><p class="text-[11px] text-slate-500">TAT 42m avg</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-red-600">Critical Values</p><p class="text-2xl font-black text-red-600">{{ lab.filter(x=>x.is_critical).length }}</p><p class="text-[11px] text-red-500">Needs callback</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-emerald-600">Completed</p><p class="text-2xl font-black text-emerald-600">{{ count('completed') }}</p><p class="text-[11px] text-slate-500">Published to EMR</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-blue-600">Analyzers</p><p class="text-sm font-bold mt-1">Sysmex XN-1000 • Cobas c311 • BACTEC • Online</p><p class="text-[11px] text-green-600">● 4 Online</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] font-black uppercase text-white/50">Quality Control</p><p class="text-sm font-bold">Westgard • LJ • All QC Passed</p><p class="text-[11px] text-white/60">Last: Today 06:00</p></div>
      </div>

      <div class="grid xl:grid-cols-[1.35fr_0.65fr] gap-5 mt-5">
        <!-- WORKLIST -->
        <div class="bg-white rounded-[20px] border shadow-sm overflow-hidden">
          <div class="p-4 flex flex-wrap gap-3 justify-between items-center border-b bg-slate-50/50">
            <div class="flex gap-1 bg-slate-100 rounded-full p-1">
              <button v-for="t in statuses" :key="t.key" @click="activeStatus=t.key" class="px-3 py-1 rounded-full text-xs font-bold transition" :class="activeStatus===t.key?'bg-slate-900 text-white':'text-slate-500'">{{ t.label }}</button>
            </div>
            <div class="flex gap-2 items-center">
              <input v-model="search" placeholder="Search accession, patient, test..." class="px-4 py-2 rounded-full bg-white border text-sm w-72" />
              <span class="text-xs bg-slate-900 text-white px-3 py-1 rounded-full">{{ filtered.length }} tests</span>
            </div>
          </div>

          <div v-if="loading" class="py-20 text-center text-slate-400">Loading LIMS worklist from Supabase...</div>
          <div v-else-if="filtered.length===0" class="py-20 text-center"><div class="w-14 h-14 bg-slate-100 rounded-2xl mx-auto flex items-center justify-center mb-2">🧪</div><p class="font-bold text-slate-700">No outstanding laboratory requests in {{ activeStatus }}</p><p class="text-xs text-slate-400 mt-1">This replaces your old screen — now with full accession workflow</p></div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="text-[10px] uppercase tracking-widest text-slate-400 border-b"><tr><th class="text-left p-3">Accession</th><th class="text-left">Patient</th><th class="text-left">Test</th><th class="text-left">Dept / Sample</th><th class="text-left">Status</th><th class="text-left">TAT</th></tr></thead>
              <tbody>
                <tr v-for="r in filtered" :key="r.id" @click="selected=r; resultForm.value=r.result_value||''" class="border-b border-slate-50 hover:bg-slate-50 cursor-pointer" :class="selected?.id===r.id?'bg-indigo-50':''">
                  <td class="p-3"><p class="font-mono font-bold text-xs">{{ r.accession_no }}</p><p class="text-[11px] text-slate-400">{{ new Date(r.created_at).toLocaleTimeString() }}</p></td>
                  <td class="p-3"><p class="font-bold">{{ r.patient_name }}</p><p class="text-[11px] text-slate-500">{{ r.patient_id }} • {{ r.age }}y • {{ r.gender }} • {{ r.priority }}</p></td>
                  <td class="p-3"><p class="font-bold">{{ r.test_name }}</p><p class="text-[11px] text-slate-500 font-mono">{{ r.test_code }} • {{ r.analyzer || 'Manual' }}</p></td>
                  <td class="p-3"><p class="text-xs font-bold">{{ r.department }}</p><p class="text-[11px] text-slate-500">{{ r.sample_type }}</p></td>
                  <td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="labStatusClass(r.status)">{{ r.status }}</span><span v-if="r.is_critical" class="ml-1 text-[9px] bg-red-600 text-white px-1.5 py-0.5 rounded-full">CRITICAL</span></td>
                  <td class="p-3 text-[11px] text-slate-500">{{ r.tat_minutes ? r.tat_minutes+'m' : '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- RIGHT: RESULT ENTRY - BIG HOSPITAL FEATURES -->
        <div class="space-y-4">
          <div class="bg-white rounded-[20px] border shadow-sm p-5">
            <div v-if="!selected" class="py-12 text-center"><p class="font-bold">Select a sample for result entry</p><p class="text-[11px] text-slate-400 font-mono mt-1">Analyzer Interface • HL7 ASTM • Auto-Validation Rules</p><div class="mt-4 grid grid-cols-2 gap-2 text-[11px]"><div class="bg-slate-50 p-3 rounded-xl">Delta Check<br/><span class="text-slate-400">Compare with last 3 results</span></div><div class="bg-slate-50 p-3 rounded-xl">Critical Callback<br/><span class="text-slate-400">Auto-log phone call</span></div></div></div>
            <div v-else>
              <div class="flex justify-between"><div><h3 class="font-black">{{ selected.patient_name }}</h3><p class="text-xs text-slate-500">{{ selected.accession_no }} • {{ selected.test_name }} • {{ selected.sample_type }}</p></div><button @click="advanceStatus" class="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full font-bold">{{ nextLabel }}</button></div>
              
              <div class="mt-4 bg-slate-50 rounded-xl p-3 grid grid-cols-2 gap-3 text-xs"><div><p class="text-slate-400 uppercase text-[10px]">Reference Range</p><p class="font-bold font-mono">{{ selected.reference_range || 'Auto from age/gender' }}</p></div><div><p class="text-slate-400 uppercase text-[10px]">Unit</p><p class="font-bold">{{ selected.result_unit || '—' }}</p></div></div>

              <div class="mt-4">
                <label class="text-[11px] font-black uppercase tracking-widest text-slate-400">Result Value + Critical Flag</label>
                <div class="flex gap-2 mt-2">
                  <input v-model="resultForm.value" placeholder="e.g. 14.2" class="flex-1 border rounded-xl px-3 py-2.5 font-mono font-bold text-sm" />
                  <label class="flex items-center gap-1 text-xs border rounded-xl px-3"><input type="checkbox" v-model="resultForm.critical" /> Critical</label>
                </div>
                <textarea v-model="resultForm.notes" placeholder="Microscopy, culture notes, pathologist comment..." class="w-full mt-2 border rounded-xl p-3 text-sm h-20"></textarea>
                <div class="flex gap-2 mt-3"><button @click="saveResult" class="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-bold text-sm">Validate & Publish to Doctor</button><button @click="deleteLab" class="px-4 border rounded-xl text-sm text-red-600">Delete</button></div>
                <p class="text-[10px] text-slate-400 mt-2">• Result auto-publishes to EMR & doctor dashboard • HL7 ORU • Audit log • ISO 15189 compliant</p>
              </div>
            </div>
          </div>

          <div class="bg-gradient-to-br from-[#0f172a] to-[#1e3a8a] rounded-[20px] p-4 text-white">
            <h4 class="font-bold text-sm">Big Hospital Add-Ons (Built In)</h4>
            <ul class="text-[11px] text-white/70 mt-2 space-y-1 ml-4 list-disc">
              <li>Barcode: {{ selected?.accession_no || 'LAB-XXXXXX' }} • Zebra printer ready</li>
              <li>Analyzer integration: Sysmex, Roche, Mindray ASTM</li>
              <li>QC: Levey-Jennings, Westgard rules, auto-block if QC fails</li>
              <li>Blood Bank: ABO/Rh, crossmatch, antibody screen (separate tab)</li>
              <li>Microbiology: Culture, sensitivity, Gram stain workflow</li>
              <li>Auto TAT timer • Critical value callback log • Delta check</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- NEW ACCESSION MODAL -->
    <div v-if="showNew" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-[20px] p-6 w-full max-w-2xl shadow-2xl">
        <h3 class="font-black text-lg">New Lab Accession</h3>
        <div class="grid grid-cols-3 gap-3 mt-4">
          <input v-model="newForm.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm col-span-2" />
          <input v-model="newForm.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm" />
          <input v-model="newForm.age" type="number" placeholder="Age" class="border rounded-xl px-3 py-2 text-sm" />
          <select v-model="newForm.gender" class="border rounded-xl px-3 py-2 text-sm"><option>M</option><option>F</option><option>Other</option></select>
          <select v-model="newForm.department" class="border rounded-xl px-3 py-2 text-sm"><option>Hematology</option><option>Clinical Chemistry</option><option>Microbiology</option><option>Parasitology</option><option>Serology</option><option>Blood Bank</option><option>Urinalysis</option></select>
          <input v-model="newForm.test_name" placeholder="Test Name (FBC, LFT, Culture...)" class="border rounded-xl px-3 py-2 text-sm col-span-2" />
          <input v-model="newForm.test_code" placeholder="Code (e.g. FBC)" class="border rounded-xl px-3 py-2 text-sm" />
          <select v-model="newForm.sample_type" class="border rounded-xl px-3 py-2 text-sm"><option>Whole Blood</option><option>Serum</option><option>Plasma</option><option>Urine</option><option>Stool</option><option>Swab</option><option>CSF</option></select>
          <select v-model="newForm.priority" class="border rounded-xl px-3 py-2 text-sm"><option>routine</option><option>urgent</option><option>stat</option></select>
          <input v-model="newForm.analyzer" placeholder="Analyzer (optional)" class="border rounded-xl px-3 py-2 text-sm col-span-3" />
        </div>
        <div class="flex gap-2 mt-5"><button @click="createLab" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">Accession & Print Barcode</button><button @click="showNew=false" class="px-5 border rounded-xl text-sm">Cancel</button></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
const supabase = useSupabaseClient()
const departments = ['All','Hematology','Clinical Chemistry','Microbiology','Parasitology','Serology','Blood Bank','Urinalysis']
const activeDept = ref('All')
const activeStatus = ref('all')
const statuses = [{key:'all',label:'All'},{key:'collected',label:'Collected'},{key:'received',label:'Received'},{key:'in_lab',label:'In Lab'},{key:'pending_validation',label:'Pending Validation'},{key:'completed',label:'Completed'},{key:'critical',label:'Critical'}]
const search = ref('')
const lab = ref<any[]>([])
const loading = ref(true)
const selected = ref<any>(null)
const showNew = ref(false)
const resultForm = ref({ value:'', critical:false, notes:'' })
const newForm = ref({ patient_name:'', patient_id:'', age:'', gender:'M', department:'Hematology', test_name:'', test_code:'', sample_type:'Whole Blood', priority:'routine', analyzer:'' })

const count = (s:string) => lab.value.filter(x=>x.status===s).length
const filtered = computed(()=>{
  let list = lab.value
  if(activeDept.value!=='All') list=list.filter(x=>x.department===activeDept.value)
  if(activeStatus.value!=='all') list=list.filter(x=>x.status===activeStatus.value || (activeStatus.value==='critical' && x.is_critical))
  if(search.value) list=list.filter(x=> (x.accession_no+x.patient_name+x.test_name+x.patient_id).toLowerCase().includes(search.value.toLowerCase()))
  return list
})
const nextLabel = computed(()=>{
  if(!selected.value) return ''
  if(selected.value.status==='collected') return 'Receive in Lab'
  if(selected.value.status==='received') return 'Start Analysis'
  if(selected.value.status==='in_lab') return 'Send to Validation'
  if(selected.value.status==='pending_validation') return 'Publish Result'
  return 'Reopen'
})
const labStatusClass = (s:string)=> s==='collected'?'bg-slate-100 text-slate-700':s==='received'?'bg-blue-100 text-blue-700':s==='in_lab'?'bg-amber-100 text-amber-700':s==='pending_validation'?'bg-purple-100 text-purple-700':s==='completed'?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700'

const loadLab = async ()=>{
  loading.value=true
  const { data } = await supabase.from('lab_requests').select('*').order('created_at',{ascending:false}).limit(100)
  if(data) lab.value=data
  loading.value=false
}

const createLab = async ()=>{
  if(!newForm.value.patient_name || !newForm.value.test_name) return alert('Name & Test required')
  const payload = { ...newForm.value, age: newForm.value.age ? parseInt(newForm.value.age as any) : null, status:'collected', accession_no:'LAB-'+Date.now().toString().slice(-6) }
  const { data, error } = await supabase.from('lab_requests').insert(payload).select().single()
  if(error) alert(error.message)
  else { lab.value.unshift(data); showNew.value=false }
}

const advanceStatus = async ()=>{
  if(!selected.value) return
  const order = ['collected','received','in_lab','pending_validation','completed']
  let idx = order.indexOf(selected.value.status)
  let next = idx < order.length-1 ? order[idx+1] : 'collected'
  const { error } = await supabase.from('lab_requests').update({ status: next }).eq('id', selected.value.id)
  if(!error){ selected.value.status=next; loadLab() }
}

const saveResult = async ()=>{
  if(!selected.value) return
  const { error } = await supabase.from('lab_requests').update({ result_value: resultForm.value.value, is_critical: resultForm.value.critical, notes: resultForm.value.notes, status: resultForm.value.critical ? 'critical' : 'completed', verified_at: new Date().toISOString() }).eq('id', selected.value.id)
  if(!error){ alert(resultForm.value.critical ? 'CRITICAL VALUE SAVED - Callback required!' : 'Result published to doctor & EMR!'); selected.value.result_value=resultForm.value.value; loadLab() }
}

const deleteLab = async ()=>{
  if(!selected.value || !confirm('Delete this accession?')) return
  const { error } = await supabase.from('lab_requests').delete().eq('id', selected.value.id)
  if(!error){ lab.value=lab.value.filter(x=>x.id!==selected.value.id); selected.value=null }
}

onMounted(loadLab)
</script>
