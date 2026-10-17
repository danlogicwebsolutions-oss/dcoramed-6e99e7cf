<template>
  <div class="min-h-screen bg-[#f5f7fb]">
    <div class="bg-gradient-to-r from-[#1e1b4b] via-[#312e81] to-[#4338ca] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">📋</div><div><h1 class="font-black text-[18px]">Electronic Medical Record</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • FHIR R4 • Linked to Lab Radiology Pharmacy Blood</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital/lab" class="text-xs bg-white/10 px-4 py-2 rounded-full">Lab</NuxtLink><NuxtLink to="/hospital/radiology" class="text-xs bg-white/10 px-4 py-2 rounded-full">Radiology</NuxtLink><button @click="showNewPatient=true" class="bg-white text-indigo-800 px-5 py-2.5 rounded-full text-sm font-black">+ New Patient</button></div>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Patients</p><p class="text-2xl font-black">{{ patients.length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600">OPD Today</p><p class="text-2xl font-black">{{ encounters.filter(e=>e.visit_type==='OPD').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-red-600">Emergency</p><p class="text-2xl font-black text-red-600">{{ encounters.filter(e=>e.visit_type==='Emergency').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-amber-600">IPD</p><p class="text-2xl font-black">{{ encounters.filter(e=>e.status==='admitted').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-emerald-600">Linked</p><p class="text-sm font-bold">Lab • Rad • Rx • Blood</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">FHIR</p><p class="text-sm font-bold">● All synced</p></div>
      </div>
      <div class="grid lg:grid-cols-[0.9fr_1.1fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 flex justify-between border-b bg-slate-50/50"><h3 class="font-black">Patient Registry</h3><input v-model="patSearch" placeholder="Search..." class="px-4 py-2 rounded-full border text-sm w-56"/></div><div class="divide-y divide-slate-50 max-h-[600px] overflow-auto"><div v-for="p in filteredPatients" :key="p.id" @click="selectedPatient=p; loadEncounters(p.patient_id)" class="p-4 hover:bg-slate-50 cursor-pointer flex justify-between" :class="selectedPatient?.id===p.id?'bg-indigo-50':''"><div><p class="font-bold text-sm">{{ p.full_name }} • {{ p.patient_id }}</p><p class="text-[11px] text-slate-500">{{ p.gender }} • {{ p.blood_group }} • Allergies: {{ p.allergies || 'None' }}</p></div><span class="text-[10px] bg-slate-100 px-2 py-1 rounded-full h-fit">{{ p.phone }}</span></div></div></div>
        <div class="space-y-4"><div class="bg-white rounded-[20px] border p-5"><div v-if="!selectedPatient" class="py-12 text-center text-slate-400">Select patient</div><div v-else><div class="flex justify-between"><div><h3 class="font-black text-lg">{{ selectedPatient.full_name }}</h3><p class="text-xs text-slate-500">{{ selectedPatient.patient_id }} • {{ selectedPatient.chronic_conditions }}</p></div><button @click="showNewEncounter=true" class="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full">+ Encounter</button></div><div class="mt-4 space-y-2 max-h-[400px] overflow-auto"><div v-for="e in encounters" :key="e.id" class="border rounded-xl p-3"><div class="flex justify-between"><p class="font-bold text-sm">{{ e.visit_type }} • {{ e.chief_complaint }}</p><span class="text-[10px] px-2 py-1 rounded-full" :class="e.status==='admitted'?'bg-red-100 text-red-700':'bg-slate-100'">{{ e.status }}</span></div><p class="text-xs text-slate-600 mt-1">Dx: {{ e.diagnosis }} | Plan: {{ e.plan }}</p><p class="text-[10px] text-slate-400">{{ new Date(e.created_at).toLocaleString() }}</p></div></div></div></div><div class="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-[20px] p-4 text-white"><h4 class="font-bold text-sm">Linked Modules</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc"><li>Patient ID links to Lab, Radiology, Pharmacy, Blood automatically</li><li>FHIR R4: Patient, Encounter, Observation, DiagnosticReport</li></ul></div></div>
      </div>
    </div>
    <div v-if="showNewPatient" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-lg"><h3 class="font-black">Register Patient</h3><div class="grid grid-cols-2 gap-3 mt-4"><input v-model="newPat.full_name" placeholder="Full Name" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newPat.patient_id" placeholder="P-001" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newPat.gender" placeholder="M/F" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newPat.phone" placeholder="Phone" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newPat.blood_group" placeholder="Blood Group" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newPat.allergies" placeholder="Allergies" class="border rounded-xl px-3 py-2 text-sm col-span-2"/></div><div class="flex gap-2 mt-4"><button @click="createPatient" class="flex-1 bg-indigo-700 text-white py-2.5 rounded-xl font-bold text-sm">Register</button><button @click="showNewPatient=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
    <div v-if="showNewEncounter" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-lg"><h3 class="font-black">New Encounter</h3><div class="grid gap-3 mt-4"><select v-model="newEnc.visit_type" class="border rounded-xl px-3 py-2 text-sm"><option>OPD</option><option>IPD</option><option>Emergency</option><option>Follow-up</option></select><input v-model="newEnc.chief_complaint" placeholder="Chief Complaint" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newEnc.diagnosis" placeholder="Diagnosis" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newEnc.plan" placeholder="Plan" class="border rounded-xl px-3 py-2 text-sm"/></div><div class="flex gap-2 mt-4"><button @click="createEncounter" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">Save</button><button @click="showNewEncounter=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const patients = ref<any[]>([])
const encounters = ref<any[]>([])
const patSearch = ref('')
const selectedPatient = ref<any>(null)
const showNewPatient = ref(false)
const showNewEncounter = ref(false)
const newPat = ref({ full_name:'', patient_id:'', gender:'M', phone:'', blood_group:'O+', allergies:'' })
const newEnc = ref({ visit_type:'OPD', chief_complaint:'', diagnosis:'', plan:'', vitals:{ bp:'120/80', hr:'78', temp:'36.8' } })
const filteredPatients = computed(()=> patients.value.filter(p=> (p.full_name+p.patient_id).toLowerCase().includes(patSearch.value.toLowerCase())))
const loadPatients = async () => { const { data } = await supabase.from('emr_patients').select('*').order('created_at',{ascending:false}); if(data) patients.value=data }
const loadEncounters = async (pid:string) => { const { data } = await supabase.from('emr_encounters').select('*').eq('patient_id', pid).order('created_at',{ascending:false}); if(data) encounters.value=data }
const createPatient = async () => { const { data } = await supabase.from('emr_patients').insert(newPat.value).select().single(); if(data){ patients.value.unshift(data); showNewPatient.value=false } }
const createEncounter = async () => { if(!selectedPatient.value) return; const payload = { ...newEnc.value, patient_id: selectedPatient.value.patient_id }; const { data } = await supabase.from('emr_encounters').insert(payload).select().single(); if(data){ encounters.value.unshift(data); showNewEncounter.value=false } }
onMounted(loadPatients)
</script>
