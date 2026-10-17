<template>
  <div class="min-h-screen bg-[#ecfdf5]">
    <div class="bg-gradient-to-r from-[#064e3b] via-[#059669] to-[#10b981] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">🏪</div><div><h1 class="font-black text-[18px]">Pharmacy POS • Point of Sale</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Retail • HMO • Cash • Inventory Deduction • Receipt</p></div></div>
        <NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid lg:grid-cols-[0.8fr_1.2fr] gap-5">
        <div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">Scan / Add Items</h3><div class="grid gap-3"><input v-model="searchDrug" placeholder="Search drug..." class="border rounded-xl px-3 py-2 text-sm"/><div class="max-h-[300px] overflow-auto space-y-1"><div v-for="d in filteredDrugs" :key="d.id" @click="addToCart(d)" class="p-2 bg-slate-50 rounded-lg flex justify-between cursor-pointer hover:bg-emerald-50 border"><div><p class="font-bold text-sm">{{ d.name }}</p><p class="text-[11px] text-slate-500">Stock {{ d.stock_qty }} • ₦{{ d.unit_price }}</p></div><span class="text-xs bg-emerald-600 text-white px-2 py-1 rounded-full h-fit">Add</span></div></div><div class="border-t pt-3 mt-3"><p class="font-black text-sm">Cart • {{ cart.length }} items</p><div v-for="(c,i) in cart" :key="i" class="flex justify-between text-sm mt-2"><span>{{ c.name }} x{{ c.qty }}</span><span class="font-bold">₦{{ (c.unit_price*c.qty).toLocaleString() }}</span></div><p class="font-black text-lg mt-3 border-t pt-2">Total ₦{{ cartTotal.toLocaleString() }}</p><button @click="checkout" class="w-full bg-emerald-600 text-white py-3 rounded-xl font-black mt-3">Checkout • Print Receipt</button></div></div></div>
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 border-b bg-slate-50/50 flex justify-between"><h3 class="font-black">POS Sales • Live from pharmacy_pos_sales</h3><span class="text-xs bg-slate-900 text-white px-3 py-1 rounded-full">{{ sales.length }} sales • ₦{{ sales.reduce((a:any,b:any)=>a+Number(b.total||0),0).toLocaleString() }}</span></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Sale</th><th class="text-left">Patient</th><th class="text-left">Items</th><th class="text-left">Total</th><th class="text-left">Payment</th></tr></thead><tbody><tr v-for="s in sales" :key="s.id" class="border-b border-slate-50"><td class="p-3 font-mono text-xs font-bold">{{ s.sale_no }}</td><td class="p-3 text-xs">{{ s.patient_name || 'Walk-in' }}</td><td class="p-3 text-[11px]">{{ (s.items||[]).map((i:any)=>i.name).join(', ').slice(0,40) }}</td><td class="p-3 font-black">₦{{ Number(s.total).toLocaleString() }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full bg-slate-100">{{ s.payment_method }}</span></td></tr></tbody></table></div></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const drugs = ref<any[]>([])
const sales = ref<any[]>([])
const searchDrug = ref('')
const cart = ref<any[]>([])
const filteredDrugs = computed(()=> drugs.value.filter(d=> d.name.toLowerCase().includes(searchDrug.value.toLowerCase())).slice(0,10))
const cartTotal = computed(()=> cart.value.reduce((a,b)=>a+(b.unit_price*b.qty),0))
const load = async () => {
  const [{ data: d }, { data: s }] = await Promise.all([
    supabase.from('pharmacy_inventory').select('*').limit(50),
    supabase.from('pharmacy_pos_sales').select('*').order('created_at',{ascending:false}).limit(20)
  ])
  if(d) drugs.value=d
  if(s) sales.value=s
}
const addToCart = (drug:any) => {
  const ex = cart.value.find(x=>x.id===drug.id)
  if(ex) ex.qty++
  else cart.value.push({ id:drug.id, name:drug.name, unit_price:drug.unit_price||500, qty:1 })
}
const checkout = async () => {
  if(cart.value.length===0) return
  const payload = { patient_name:'Walk-in', items:cart.value, total:cartTotal.value, payment_method:'cash', status:'completed' }
  const { data } = await supabase.from('pharmacy_pos_sales').insert(payload).select().single()
  if(data){ sales.value.unshift(data); cart.value=[] }
}
onMounted(load)
</script>
