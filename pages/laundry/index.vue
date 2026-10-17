<template>
  <div class="min-h-screen bg-[#f0f9ff]">
    <div class="bg-gradient-to-br from-[#0c4a6e] via-[#0284c7] to-[#38bdf8] text-white relative overflow-hidden">
      <div class="max-w-[1800px] mx-auto px-8 py-7 flex justify-between items-center"><div class="flex items-center gap-5"><div class="w-14 h-14 bg-white/15 backdrop-blur-xl rounded-[18px] flex items-center justify-center text-2xl">👕</div><div><h1 class="font-black text-[22px]">Laundry & Linen • Hospital Hygiene</h1><p class="text-[11px] tracking-[0.2em] text-white/60 uppercase">Bed Sheets • Scrubs • Theatre Linen • Washing • Ironing • Distribution</p></div></div><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 backdrop-blur px-4 py-3 rounded-full border border-white/10">IT Command</NuxtLink></div>
    </div>
    <div class="max-w-[1800px] mx-auto px-8 py-7">
      <div class="grid grid-cols-12 gap-5"><div class="col-span-12 lg:col-span-8 bg-white/70 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] overflow-hidden"><div class="p-6 border-b border-slate-100/50 flex justify-between"><h3 class="font-black text-[15px]">Linen Batches • Premium</h3><span class="text-[11px] bg-sky-100 text-sky-700 px-3 py-1 rounded-full font-bold">{{ batches.length }} batches</span></div><div class="overflow-x-auto"><table class="w-full"><thead class="text-[10px] uppercase tracking-widest text-slate-400 border-b"><tr><th class="text-left p-4">Batch</th><th class="text-left">Item</th><th class="text-left">Qty</th><th class="text-left">Ward</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="b in batches" :key="b.id" class="border-b border-slate-50 hover:bg-sky-50/30"><td class="p-4 font-mono text-[12px] font-black">{{ b.batch_no }}</td><td class="p-4 font-bold text-[13px]">{{ b.item_type }}</td><td class="p-4 text-[12px]">{{ b.quantity }}</td><td class="p-4 text-[11px]">{{ b.ward||'Ward A' }}</td><td class="p-4"><span class="text-[10px] px-3 py-1 rounded-full font-black uppercase" :class="b.status==='clean'?'bg-emerald-500 text-white':'bg-sky-100 text-sky-700'">{{ b.status }}</span></td></tr></tbody></table></div></div><div class="col-span-12 lg:col-span-4 space-y-5"><div class="bg-gradient-to-br from-[#0c4a6e] to-[#0284c7] rounded-[28px] p-6 text-white shadow-[0_20px_60px_rgba(2,132,199,0.3)]"><p class="text-[10px] uppercase text-white/50">Linen Clean</p><p class="text-[32px] font-black mt-2">{{ batches.filter(b=>b.status==='clean').length }} / {{ batches.length }}</p><p class="text-[11px] text-white/60">Infection control • Daily wash</p></div></div></div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const batches = ref<any[]>([])
onMounted(async()=>{const {data}=await supabase.from('laundry_linen').select('*').order('created_at',{ascending:false}); if(data) batches.value=data})
</script>
