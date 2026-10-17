<template>
  <div class="min-h-screen bg-[#f8fafc]">
    <div class="bg-gradient-to-r from-[#1e293b] via-[#334155] to-[#475569] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">📦</div><div><h1 class="font-black text-[18px]">Hospital Inventory & Assets</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Consumables • Equipment • Linen • Reagents • IT • Maintenance</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink><button @click="showNew=true" class="bg-white text-slate-800 px-5 py-2.5 rounded-full text-sm font-black">+ Add Item</button></div>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Total Items</p><p class="text-2xl font-black">{{ items.length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-amber-600">Low Stock</p><p class="text-2xl font-black text-amber-600">{{ items.filter(i=>i.stock_qty<=i.reorder_level).length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-red-600">Out of Stock</p><p class="text-2xl font-black text-red-600">{{ items.filter(i=>i.stock_qty===0).length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600">Equipment</p><p class="text-2xl font-black">{{ items.filter(i=>i.category==='Equipment').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-emerald-600">Value</p><p class="text-xl font-black">₦{{ totalValue.toLocaleString() }}</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Maintenance</p><p class="text-sm font-bold">{{ items.filter(i=>i.status==='maintenance').length }} under maintenance</p></div>
      </div>
      <div class="bg-white rounded-[20px] border overflow-hidden mt-5"><div class="p-4 flex justify-between border-b bg-slate-50/50"><h3 class="font-black">Inventory • Linked to OT, Wards, Lab, Pharmacy</h3><div class="flex gap-2"><select v-model="catFilter" class="px-3 py-2 rounded-full border text-sm"><option value="">All Categories</option><option>Consumable</option><option>Equipment</option><option>Linen</option><option>Surgical</option><option>Reagent</option><option>IT</option></select><input v-model="search" placeholder="Search item..." class="px-4 py-2 rounded-full border text-sm w-56"/></div></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Item</th><th class="text-left">Category</th><th class="text-left">Stock</th><th class="text-left">Location</th><th class="text-left">Cost</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="it in filtered" :key="it.id" class="border-b border-slate-50 hover:bg-slate-50"><td class="p-3 font-bold">{{ it.item_name }}</td><td class="p-3 text-xs"><span class="px-2 py-1 rounded-full bg-slate-100">{{ it.category }}</span></td><td class="p-3"><p class="font-black" :class="it.stock_qty<=it.reorder_level?'text-red-600':''">{{ it.stock_qty }} {{ it.unit }}</p><p class="text-[10px] text-slate-400">Reorder {{ it.reorder_level }}</p></td><td class="p-3 text-xs">{{ it.location }}</td><td class="p-3 text-xs">₦{{ Number(it.unit_cost).toLocaleString() }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="it.status==='available'?'bg-green-100 text-green-700':it.status==='low'?'bg-amber-100 text-amber-700':'bg-red-100 text-red-700'">{{ it.status }}</span></td></tr></tbody></table></div></div>
    </div>
    <div v-if="showNew" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-sm"><h3 class="font-black">Add Inventory Item</h3><div class="grid gap-3 mt-4"><input v-model="newItem.item_name" placeholder="Item Name" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newItem.category" class="border rounded-xl px-3 py-2 text-sm"><option>Consumable</option><option>Equipment</option><option>Linen</option><option>Surgical</option><option>Reagent</option><option>IT</option><option>Furniture</option></select><input v-model.number="newItem.stock_qty" type="number" placeholder="Qty" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newItem.location" placeholder="Location" class="border rounded-xl px-3 py-2 text-sm"/></div><div class="flex gap-2 mt-4"><button @click="createItem" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">Add</button><button @click="showNew=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const items = ref<any[]>([])
const search = ref('')
const catFilter = ref('')
const showNew = ref(false)
const newItem = ref({ item_name:'', category:'Consumable', stock_qty:10, reorder_level:10, unit_cost:0, location:'Store A', status:'available' })
const filtered = computed(()=> items.value.filter(i=> (i.item_name.toLowerCase().includes(search.value.toLowerCase()) && (catFilter.value==='' || i.category===catFilter.value))))
const totalValue = computed(()=> items.value.reduce((a,b)=>a+(b.stock_qty*b.unit_cost),0))
const load = async () => { const { data } = await supabase.from('hospital_inventory').select('*').order('item_name'); if(data) items.value=data }
const createItem = async () => { const { data } = await supabase.from('hospital_inventory').insert(newItem.value).select().single(); if(data){ items.value.push(data); showNew.value=false } }
onMounted(load)
</script>
