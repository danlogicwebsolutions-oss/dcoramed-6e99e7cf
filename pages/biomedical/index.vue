<template>
  <div class="min-h-screen bg-[#faf5ff]">
    <div class="bg-gradient-to-br from-[#1e1b4b] via-[#5b21b6] to-[#7c3aed] text-white relative overflow-hidden">
      <div class="max-w-[1800px] mx-auto px-8 py-7 flex justify-between items-center"><div class="flex items-center gap-5"><div class="w-14 h-14 bg-white/15 backdrop-blur-xl rounded-[18px] flex items-center justify-center text-2xl">🔧</div><div><h1 class="font-black text-[22px]">Biomedical Engineering • Assets</h1><p class="text-[11px] tracking-[0.2em] text-white/60 uppercase">PM • Calibration • Fault • Asset Tracking • Uptime • Compliance</p></div></div><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 backdrop-blur px-4 py-3 rounded-full border border-white/10">IT Command</NuxtLink></div>
    </div>
    <div class="max-w-[1800px] mx-auto px-8 py-7">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase text-slate-400">Total Assets</p><p class="text-[28px] font-black mt-1">{{ assets.length }}</p></div>
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase text-emerald-600">Operational</p><p class="text-[28px] font-black mt-1 text-emerald-600">{{ assets.filter(a=>a.status==='operational').length }}</p></div>
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase text-amber-600">Calibration Due</p><p class="text-[28px] font-black mt-1 text-amber-600">{{ assets.filter(a=>a.status==='calibration_due').length }}</p></div>
        <div class="bg-gradient-to-br from-[#1e1b4b] to-[#7c3aed] rounded-[20px] p-5 text-white shadow-[0_20px_60px_rgba(124,58,237,0.3)]"><p class="text-[10px] uppercase text-white/50">Uptime</p><p class="text-[28px] font-black mt-1">{{ Math.round((assets.filter(a=>a.status==='operational').length/(assets.length||1))*100) }}%</p></div>
      </div>
      <div class="bg-white/70 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] overflow-hidden mt-6"><div class="p-6 border-b border-slate-100/50 flex justify-between"><h3 class="font-black text-[15px]">Biomedical Assets • Premium</h3><span class="text-[11px] bg-violet-100 text-violet-700 px-3 py-1 rounded-full font-bold">PM • Calibration</span></div><div class="overflow-x-auto"><table class="w-full"><thead class="text-[10px] uppercase tracking-widest text-slate-400 border-b"><tr><th class="text-left p-4">Asset ID</th><th class="text-left">Equipment</th><th class="text-left">Model</th><th class="text-left">Location</th><th class="text-left">Status</th><th class="text-left">Next PM</th></tr></thead><tbody><tr v-for="a in assets" :key="a.id" class="border-b border-slate-50 hover:bg-violet-50/30"><td class="p-4 font-mono text-[12px] font-black">{{ a.asset_id }}</td><td class="p-4 font-bold text-[13px]">{{ a.equipment_name }}</td><td class="p-4 text-[11px]">{{ a.model }}</td><td class="p-4 text-[11px]">{{ a.location }}</td><td class="p-4"><span class="text-[10px] px-3 py-1 rounded-full font-black uppercase" :class="a.status==='operational'?'bg-emerald-500 text-white':a.status==='calibration_due'?'bg-amber-500 text-white':'bg-red-500 text-white'">{{ a.status }}</span></td><td class="p-4 text-[11px]">{{ a.next_pm }}</td></tr></tbody></table></div></div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const assets = ref<any[]>([])
onMounted(async()=>{const {data}=await supabase.from('biomedical_assets').select('*').order('created_at',{ascending:false}); if(data) assets.value=data})
</script>
