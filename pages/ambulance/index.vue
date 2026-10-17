<template>
  <div class="min-h-screen bg-[#fef2f2]">
    <div class="bg-gradient-to-r from-[#7f1d1d] via-[#dc2626] to-[#ef4444] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">🚑</div><div><h1 class="font-black text-[18px]">Ambulance Dispatch • Emergency</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • AMB-01 AMB-02 AMB-03 • GPS • ETA • Triage • Emergency</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital/emr" class="text-xs bg-white/10 px-4 py-2 rounded-full">EMR</NuxtLink><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink><button @click="showNew=true" class="bg-white text-red-700 px-5 py-2.5 rounded-full text-sm font-black">+ Dispatch</button></div>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Total Dispatches</p><p class="text-2xl font-black">{{ dispatches.length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-red-600">En Route</p><p class="text-2xl font-black text-red-600">{{ dispatches.filter(d=>d.status==='en_route').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-amber-600">Dispatched</p><p class="text-2xl font-black text-amber-600">{{ dispatches.filter(d=>d.status==='dispatched').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-green-600">Completed</p><p class="text-2xl font-black text-green-600">{{ dispatches.filter(d=>d.status==='completed').length }}</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Fleet</p><p class="text-sm font-bold">3 Ambulances • GPS Live</p></div>
      </div>
      <div class="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 border-b bg-slate-50/50"><h3 class="font-black">Dispatch Log • Linked to EMR, Emergency, Wards, Billing</h3></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Dispatch</th><th class="text-left">Patient</th><th class="text-left">Pickup → Destination</th><th class="text-left">Ambulance</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="d in dispatches" :key="d.id" class="border-b border-slate-50"><td class="p-3 font-mono text-xs font-bold">{{ d.dispatch_no }}</td><td class="p-3"><p class="font-bold">{{ d.patient_name }}</p><p class="text-[11px] text-slate-500">{{ d.priority }}</p></td><td class="p-3 text-xs">{{ d.pickup_location }} → {{ d.destination }}</td><td class="p-3 text-xs">{{ d.ambulance_id }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="d.status==='en_route'?'bg-red-600 text-white':d.status==='completed'?'bg-green-100 text-green-700':'bg-amber-100 text-amber-700'">{{ d.status }}</span></td></tr></tbody></table></div></div>
        <div class="space-y-4"><div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">Fleet Status</h3><div class="space-y-2"><div v-for="amb in ['AMB-01','AMB-02','AMB-03']" :key="amb" class="flex justify-between items-center p-3 rounded-xl border" :class="dispatches.some(d=>d.ambulance_id===amb && (d.status==='dispatched' || d.status==='en_route'))?'bg-red-50 border-red-200':'bg-green-50 border-green-200'"><p class="font-bold text-sm">{{ amb }}</p><span class="text-[10px] px-2 py-1 rounded-full" :class="dispatches.some(d=>d.ambulance_id===amb && (d.status==='dispatched' || d.status==='en_route'))?'bg-red-600 text-white':'bg-green-600 text-white'">{{ dispatches.some(d=>d.ambulance_id===amb && (d.status==='dispatched' || d.status==='en_route'))?'Busy':'Available' }}</span></div></div></div><div class="bg-gradient-to-br from-red-700 to-red-900 rounded-[20px] p-4 text-white"><h4 class="font-bold text-sm">Emergency Features</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc"><li>GPS tracking • ETA • Triage • Emergency call</li><li>Linked to EMR pre-registration • Emergency ward</li><li>Billing auto (ambulance charge) • Audit</li></ul></div></div>
      </div>
    </div>
    <div v-if="showNew" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-sm"><h3 class="font-black">Dispatch Ambulance</h3><div class="grid gap-3 mt-4"><input v-model="newDisp.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newDisp.pickup_location" placeholder="Pickup Location" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newDisp.ambulance_id" class="border rounded-xl px-3 py-2 text-sm"><option>AMB-01</option><option>AMB-02</option><option>AMB-03</option></select><select v-model="newDisp.priority" class="border rounded-xl px-3 py-2 text-sm"><option>emergency</option><option>urgent</option><option>routine</option></select></div><div class="flex gap-2 mt-4"><button @click="createDisp" class="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-bold text-sm">Dispatch</button><button @click="showNew=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const dispatches = ref<any[]>([])
const showNew = ref(false)
const newDisp = ref({ patient_name:'', pickup_location:'', destination:'VICAR Hospital Emergency', ambulance_id:'AMB-01', priority:'emergency', status:'dispatched' })
const load = async () => { const { data } = await supabase.from('ambulance_dispatch').select('*').order('created_at',{ascending:false}); if(data) dispatches.value=data }
const createDisp = async () => { const { data } = await supabase.from('ambulance_dispatch').insert(newDisp.value).select().single(); if(data){ dispatches.value.unshift(data); showNew.value=false } }
onMounted(load)
</script>
