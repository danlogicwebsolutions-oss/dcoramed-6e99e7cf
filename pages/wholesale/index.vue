<template>
  <div class="min-h-screen bg-[#fffbeb]">
    <div class="bg-gradient-to-br from-[#78350f] via-[#d97706] to-[#f59e0b] text-white relative overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]"></div>
      <div class="max-w-[1800px] mx-auto px-8 py-7 flex justify-between items-center relative">
        <div class="flex items-center gap-5"><div class="w-14 h-14 bg-white/15 backdrop-blur-xl rounded-[18px] flex items-center justify-center text-2xl">🏭</div><div><h1 class="font-black text-[22px] tracking-tight">Pharmacy Wholesale • Distribution</h1><p class="text-[11px] tracking-[0.2em] text-white/60 uppercase">VICAR HOSPITAL • Supplier Orders • GRN • Batch Tracking • NAFDAC</p></div></div>
        <div class="flex gap-2"><button @click="showNew=true" class="bg-white text-amber-700 px-6 py-3 rounded-full text-sm font-black shadow-lg">+ New Order</button><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 backdrop-blur px-4 py-3 rounded-full border border-white/10">IT Command</NuxtLink></div>
      </div>
    </div>
    <div class="max-w-[1800px] mx-auto px-8 py-7">
      <div class="grid grid-cols-12 gap-5">
        <div class="col-span-12 lg:col-span-8"><div class="bg-white/70 backdrop-blur-xl rounded-[28px] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] overflow-hidden"><div class="p-6 border-b border-slate-100/50 flex justify-between"><h3 class="font-black text-[15px]">Wholesale Orders • Premium</h3><span class="text-[11px] bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold">₦{{ orders.reduce((a:any,b:any)=>a+Number(b.total_amount||0),0).toLocaleString() }} total</span></div><div class="overflow-x-auto"><table class="w-full"><thead class="text-[10px] uppercase tracking-widest text-slate-400 border-b border-slate-50"><tr><th class="text-left p-4">Order</th><th class="text-left">Supplier</th><th class="text-left">Items</th><th class="text-left">Amount</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="o in orders" :key="o.id" class="border-b border-slate-50/80 hover:bg-amber-50/30 transition"><td class="p-4 font-mono text-[12px] font-black">{{ o.order_no }}</td><td class="p-4 font-bold text-[13px]">{{ o.supplier }}</td><td class="p-4 text-[11px]">{{ (o.items||[]).length }} SKUs</td><td class="p-4 font-black text-[13px]">₦{{ Number(o.total_amount).toLocaleString() }}</td><td class="p-4"><span class="text-[10px] px-3 py-1 rounded-full font-black uppercase" :class="o.status==='received'?'bg-emerald-500 text-white':'bg-amber-100 text-amber-700'">{{ o.status }}</span></td></tr></tbody></table></div></div></div>
        <div class="col-span-12 lg:col-span-4 space-y-5"><div class="bg-gradient-to-br from-[#78350f] to-[#d97706] rounded-[28px] p-6 text-white shadow-[0_20px_60px_rgba(217,119,6,0.3)]"><p class="text-[10px] uppercase tracking-widest text-white/50">Wholesale Value</p><p class="text-[32px] font-black mt-2">₦{{ orders.reduce((a:any,b:any)=>a+Number(b.total_amount||0),0).toLocaleString() }}</p><p class="text-[11px] text-white/60">Pending GRN • Supplier: Emzor, Fidson</p></div><div class="bg-white/70 backdrop-blur-xl rounded-[28px] border border-white p-6 shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><h4 class="font-black text-[13px] mb-3">Wholesale Features</h4><ul class="space-y-2 text-[12px]"><li>● Supplier orders • GRN • Batch • Expiry • NAFDAC</li><li>● Purchase orders • Invoices • Payment • Returns</li><li>● Links to pharmacy_inventory auto restock</li></ul></div></div>
      </div>
    </div>
    <div v-if="showNew" class="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xl flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[28px] p-8 w-full max-w-md shadow-[0_32px_80px_rgba(0,0,0,0.3)]"><h3 class="font-black text-[18px]">New Wholesale Order</h3><div class="grid gap-3 mt-6"><input v-model="newO.supplier" placeholder="Supplier (e.g. Emzor)" class="border rounded-[14px] px-4 py-3 text-sm"/><input v-model.number="newO.total_amount" type="number" placeholder="Total Amount" class="border rounded-[14px] px-4 py-3 text-sm"/></div><div class="flex gap-2 mt-6"><button @click="create" class="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 text-white py-3.5 rounded-[14px] font-black text-sm">Order</button><button @click="showNew=false" class="px-6 border rounded-[14px] text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const orders = ref<any[]>([])
const showNew = ref(false)
const newO = ref({ supplier:'Emzor Pharmaceuticals', total_amount:250000, status:'pending', items:[] })
const load = async () => { const { data } = await supabase.from('pharmacy_wholesale').select('*').order('created_at',{ascending:false}); if(data) orders.value=data }
const create = async () => { const { data } = await supabase.from('pharmacy_wholesale').insert(newO.value).select().single(); if(data){ orders.value.unshift(data); showNew.value=false } }
onMounted(load)
</script>
