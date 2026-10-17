<template>
  <div class="min-h-screen bg-[#f5f3ff]">
    <div class="bg-gradient-to-r from-[#1e1b4b] via-[#3730a3] to-[#6366f1] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">🔬</div><div><h1 class="font-black text-[18px]">Lab Equipment Interface • ASTM • HL7</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Sysmex • Cobas • Mindray • LIS2-A2 • Auto Validation • Bidirectional</p></div></div>
        <NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT Command Center</NuxtLink>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Devices Connected</p><p class="text-2xl font-black">8</p><p class="text-[11px] text-green-600">● 6 online</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-purple-600">ASTM Messages Today</p><p class="text-2xl font-black">{{ logs.length }}</p><p class="text-[11px]">Parsed 92%</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600">HL7 FHIR</p><p class="text-2xl font-black">Live</p><p class="text-[11px]">EMR sync OK</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-amber-600">Errors</p><p class="text-2xl font-black text-amber-600">2</p><p class="text-[11px]">Checksum fail</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Autoverification</p><p class="text-sm font-bold">Delta check • QC lock</p></div>
      </div>
      <div class="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 border-b bg-slate-50/50 flex justify-between"><h3 class="font-black">Equipment Logs • Real ASTM/HL7 from devices</h3><button @click="simulate" class="text-xs bg-indigo-600 text-white px-4 py-2 rounded-full">Simulate Device Result</button></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Device</th><th class="text-left">Protocol</th><th class="text-left">Patient / Test</th><th class="text-left">Value</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="l in logs" :key="l.id" class="border-b border-slate-50"><td class="p-3"><p class="font-bold text-xs">{{ l.device_name }}</p><p class="text-[10px] text-slate-400">{{ l.device_id }}</p></td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full bg-slate-100 font-bold">{{ l.protocol }}</span></td><td class="p-3 text-xs">{{ l.patient_id }} • {{ l.test_code }}</td><td class="p-3 font-mono text-xs font-bold">{{ l.result_value }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="l.status==='validated'?'bg-green-100 text-green-700':'bg-amber-100 text-amber-700'">{{ l.status }}</span></td></tr></tbody></table></div></div>
        <div class="space-y-4"><div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">Connected Analyzers</h3><ul class="text-[11px] space-y-2"><li class="flex justify-between p-2 bg-slate-50 rounded-lg"><span>Sysmex XN-1000 (CBC)</span><span class="text-green-600">● Online ASTM</span></li><li class="flex justify-between p-2 bg-slate-50 rounded-lg"><span>Cobas e411 (Immuno)</span><span class="text-green-600">● Online ASTM</span></li><li class="flex justify-between p-2 bg-slate-50 rounded-lg"><span>Mindray BC-6800</span><span class="text-green-600">● Online HL7</span></li><li class="flex justify-between p-2 bg-slate-50 rounded-lg"><span>Selectra Pro M (Chem)</span><span class="text-slate-400">○ Idle</span></li></ul></div><div class="bg-gradient-to-br from-indigo-700 to-violet-800 rounded-[20px] p-4 text-white"><h4 class="font-bold text-sm">Big Lab Interface Features</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc"><li>ASTM E1381/E1394 • HL7 v2.5 • LIS2-A2 • Bidirectional query</li><li>Autoverification • Delta check • QC lock • Reflex testing</li><li>Direct to lab_requests → auto result → EMR → Doctor task</li></ul></div></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const logs = ref<any[]>([])
const load = async () => { const { data } = await supabase.from('lab_equipment_logs').select('*').order('created_at',{ascending:false}); if(data) logs.value=data }
const simulate = async () => {
  const payload = { device_name:'Sysmex XN-1000', device_id:'SYSMEX-01', protocol:'ASTM', patient_id:'P-00'+Math.floor(Math.random()*9+1), test_code:'CBC', result_value:'WBC '+(Math.random()*5+4).toFixed(1), status:'received', raw_message:'ASTM|... simulated' }
  const { data } = await supabase.from('lab_equipment_logs').insert(payload).select().single()
  if(data) logs.value.unshift(data)
}
onMounted(load)
</script>
