<template>
  <div class="min-h-screen bg-[#f0f9ff]">
    <div class="bg-gradient-to-r from-[#0c4a6e] via-[#075985] to-[#0284c7] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">🛏️</div><div><h1 class="font-black text-[18px]">Wards & Inpatient Management</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Bed Management • ADT • Nursing • Bed 320</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink><button @click="showAdmit=true" class="bg-white text-sky-800 px-5 py-2.5 rounded-full text-sm font-black">+ Admit Patient</button></div>
      </div>
    </div>

    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div v-for="w in wards" :key="w.id" class="bg-white rounded-[16px] p-4 border shadow-sm">
          <p class="text-[10px] font-black uppercase" :class="wardColor(w.ward_type)">{{ w.ward_name }}</p>
          <p class="text-sm font-bold mt-1">{{ w.ward_type }}</p>
          <div class="mt-2"><div class="w-full bg-slate-100 rounded-full h-2"><div class="h-2 rounded-full" :class="occupancyColor(w)" :style="{width:(w.occupied_beds/w.total_beds*100)+'%'}"></div></div><p class="text-[11px] mt-1">{{ w.occupied_beds }}/{{ w.total_beds }} occupied • {{ w.total_beds-w.occupied_beds }} free</p></div>
        </div>
      </div>

      <div class="grid lg:grid-cols-[1.1fr_0.9fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 flex justify-between border-b bg-slate-50/50"><h3 class="font-black">Admissions • ADT</h3><span class="text-xs bg-slate-900 text-white px-3 py-1 rounded-full">{{ admissions.length }} admitted</span></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Patient</th><th class="text-left">Ward / Bed</th><th class="text-left">Diagnosis</th><th class="text-left">Status</th><th class="text-left">LOS</th></tr></thead><tbody><tr v-for="a in admissions" :key="a.id" class="border-b border-slate-50 hover:bg-slate-50"><td class="p-3"><p class="font-bold">{{ a.patient_name }}</p><p class="text-[11px] text-slate-500">{{ a.patient_id }} • {{ a.admission_type }}</p></td><td class="p-3"><p class="font-bold text-sky-700">{{ a.ward_name }}</p><p class="text-[11px]">{{ a.bed_no }}</p></td><td class="p-3 text-xs">{{ a.diagnosis }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="a.status==='admitted'?'bg-blue-100 text-blue-700':a.status==='critical'?'bg-red-100 text-red-700':'bg-green-100 text-green-700'">{{ a.status }}</span></td><td class="p-3 text-[11px]">{{ Math.floor((Date.now()-new Date(a.admitted_at).getTime())/86400000) }}d</td></tr></tbody></table></div></div>

        <div class="space-y-4">
          <div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">Bed Management</h3><div class="grid grid-cols-10 gap-1.5"><div v-for="n in 20" :key="n" class="w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold border" :class="n<=12?'bg-red-100 text-red-700 border-red-200':'bg-green-100 text-green-700 border-green-200'">{{ n }}</div></div><p class="text-[11px] text-slate-500 mt-3">Red = Occupied • Green = Free • Click bed to assign (ADT: Admit Discharge Transfer)</p></div>
          <div class="bg-gradient-to-br from-sky-700 to-indigo-800 rounded-[20px] p-4 text-white"><h4 class="font-bold text-sm">Big Hospital Features</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc"><li>Bed 320 management • ICU • NICU • Isolation</li><li>Nursing handover • Vitals flowsheet • I/O chart</li><li>ADT HL7 • Transfer • Discharge summary auto</li><li>Linked to EMR, Billing (bed charges auto)</li></ul></div>
        </div>
      </div>
    </div>

    <div v-if="showAdmit" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-lg"><h3 class="font-black">Admit Patient</h3><div class="grid grid-cols-2 gap-3 mt-4"><input v-model="newAdm.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newAdm.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newAdm.ward_name" class="border rounded-xl px-3 py-2 text-sm"><option v-for="w in wards" :key="w.id" :value="w.ward_name">{{ w.ward_name }}</option></select><input v-model="newAdm.bed_no" placeholder="Bed No (A-12)" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newAdm.diagnosis" placeholder="Diagnosis" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><select v-model="newAdm.admission_type" class="border rounded-xl px-3 py-2 text-sm col-span-2"><option>Emergency</option><option>Elective</option><option>Transfer</option></select></div><div class="flex gap-2 mt-4"><button @click="admit" class="flex-1 bg-sky-700 text-white py-2.5 rounded-xl font-bold text-sm">Admit</button><button @click="showAdmit=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const wards = ref<any[]>([])
const admissions = ref<any[]>([])
const showAdmit = ref(false)
const newAdm = ref({ patient_name:'', patient_id:'', ward_name:'Male General', bed_no:'', diagnosis:'', admission_type:'Emergency', status:'admitted' })
const wardColor = (t:string) => t==='ICU'?'text-red-600':t==='Maternity'?'text-pink-600':'text-sky-600'
const occupancyColor = (w:any) => (w.occupied_beds/w.total_beds>0.9)?'bg-red-500':(w.occupied_beds/w.total_beds>0.7)?'bg-amber-500':'bg-green-500'
const load = async () => {
  const { data: w } = await supabase.from('hospital_wards').select('*').order('ward_name')
  const { data: a } = await supabase.from('ward_admissions').select('*').order('admitted_at',{ascending:false})
  if(w) wards.value=w
  if(a) admissions.value=a
}
const admit = async () => {
  const { data } = await supabase.from('ward_admissions').insert(newAdm.value).select().single()
  if(data){ admissions.value.unshift(data); showAdmit.value=false; const ward = wards.value.find(x=>x.ward_name===newAdm.value.ward_name); if(ward) ward.occupied_beds++ }
}
onMounted(load)
</script>
