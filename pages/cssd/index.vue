<template>
  <div class="min-h-screen bg-[#ecfdf5]">
    <div class="bg-gradient-to-br from-[#064e3b] via-[#059669] to-[#10b981] text-white relative overflow-hidden">
      <div class="max-w-[1800px] mx-auto px-8 py-7 flex justify-between items-center"><div class="flex items-center gap-5"><div class="w-14 h-14 bg-white/15 backdrop-blur-xl rounded-[18px] flex items-center justify-center text-2xl">🧼</div><div><h1 class="font-black text-[22px]">CSSD • Sterilization Unit</h1><p class="text-[11px] tracking-[0.2em] text-white/60 uppercase">Autoclave • ETO • Plasma • Pack Tracking • Expiry • Theatre</p></div></div><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 backdrop-blur px-4 py-3 rounded-full border border-white/10">IT Command</NuxtLink></div>
    </div>
    <div class="max-w-[1800px] mx-auto px-8 py-7">
      <div class="grid grid-cols-12 gap-5">
        <div class="col-span-12 lg:col-span-8 bg-white/70 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] overflow-hidden"><div class="p-6 border-b border-slate-100/50 flex justify-between"><h3 class="font-black text-[15px]">Sterilization Packs • Premium</h3><span class="text-[11px] bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold">{{ packs.length }} packs</span></div><div class="overflow-x-auto"><table class="w-full"><thead class="text-[10px] uppercase tracking-widest text-slate-400 border-b"><tr><th class="text-left p-4">Pack</th><th class="text-left">Name</th><th class="text-left">Type</th><th class="text-left">Status</th><th class="text-left">Expiry</th></tr></thead><tbody><tr v-for="p in packs" :key="p.id" class="border-b border-slate-50 hover:bg-emerald-50/30"><td class="p-4 font-mono text-[12px] font-black">{{ p.pack_no }}</td><td class="p-4 font-bold text-[13px]">{{ p.pack_name }}</td><td class="p-4 text-[11px]">{{ p.sterilization_type }}</td><td class="p-4"><span class="text-[10px] px-3 py-1 rounded-full font-black uppercase" :class="p.status==='sterile'?'bg-emerald-500 text-white':'bg-amber-100 text-amber-700'">{{ p.status }}</span></td><td class="p-4 text-[11px]">{{ p.expiry_date }}</td></tr></tbody></table></div></div>
        <div class="col-span-12 lg:col-span-4 space-y-5"><div class="bg-gradient-to-br from-[#064e3b] to-[#059669] rounded-[28px] p-6 text-white shadow-[0_20px_60px_rgba(5,150,105,0.3)]"><p class="text-[10px] uppercase text-white/50">Sterile Stock</p><p class="text-[32px] font-black mt-2">{{ packs.filter(p=>p.status==='sterile').length }} / {{ packs.length }}</p><p class="text-[11px] text-white/60">Ready for theatre • Autoclave log</p></div><div class="bg-white/70 backdrop-blur-xl rounded-[28px] border border-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><h4 class="font-black text-[13px] mb-3">CSSD Workflow</h4><p class="text-[12px] text-slate-600">Dirty → Cleaning → Packing → Sterilizing → Sterile → Distributed → Expired • ISO 13485 • Traceability</p></div></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const packs = ref<any[]>([])
onMounted(async()=>{const {data}=await supabase.from('cssd_packs').select('*').order('created_at',{ascending:false}); if(data) packs.value=data})
</script>
