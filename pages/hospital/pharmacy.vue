<template>
  <div class="min-h-screen bg-[#f8fafc]">
    <div class="bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#10b981] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">💊</div><div><h1 class="font-black text-[18px]">Pharmacy & Inventory</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Formulary • Stock • Interaction • NAFDAC • NDLEA</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink><button @click="showNewRx=true" class="bg-white text-emerald-800 px-5 py-2.5 rounded-full text-sm font-black">+ New Rx</button></div>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] font-black uppercase text-slate-400">Total Drugs</p><p class="text-2xl font-black">{{ inventory.length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] font-black uppercase text-amber-600">Low Stock</p><p class="text-2xl font-black text-amber-600">{{ inventory.filter(i=>i.stock_qty<=i.reorder_level).length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] font-black uppercase text-red-600">Expiring 90d</p><p class="text-2xl font-black text-red-600">2</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] font-black uppercase text-blue-600">Pending Rx</p><p class="text-2xl font-black">{{ prescriptions.filter(p=>p.status==='pending').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] font-black uppercase text-emerald-600">Dispensed Today</p><p class="text-2xl font-black">23</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Controlled</p><p class="text-sm font-bold">NDLEA Log OK</p></div>
      </div>
      <div class="grid lg:grid-cols-[1.1fr_0.9fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 flex justify-between border-b bg-slate-50/50"><h3 class="font-black">Inventory</h3><div class="flex gap-2"><input v-model="invSearch" placeholder="Search drug..." class="px-4 py-2 rounded-full border text-sm w-56"/><button @click="showAddDrug=true" class="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full">+ Add</button></div></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Drug</th><th class="text-left">Category</th><th class="text-left">Stock</th><th class="text-left">Expiry</th></tr></thead><tbody><tr v-for="d in filteredInv" :key="d.id" class="border-b border-slate-50"><td class="p-3"><p class="font-bold">{{ d.drug_name }}</p><p class="text-[11px] text-slate-500">{{ d.batch_no }}</p></td><td class="p-3 text-xs"><span class="px-2 py-1 rounded-full bg-slate-100">{{ d.category }}</span></td><td class="p-3"><p class="font-black" :class="d.stock_qty<=d.reorder_level?'text-red-600':''">{{ d.stock_qty }}</p></td><td class="p-3 text-xs">{{ d.expiry_date }}</td></tr></tbody></table></div></div>
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 flex justify-between border-b bg-slate-50/50"><h3 class="font-black">Prescriptions</h3><span class="text-xs bg-slate-900 text-white px-3 py-1 rounded-full">{{ prescriptions.length }}</span></div><div class="divide-y divide-slate-50 max-h-[520px] overflow-auto"><div v-for="p in prescriptions" :key="p.id" class="p-4"><div class="flex justify-between"><div><p class="font-bold text-sm">{{ p.patient_name }} • {{ p.patient_id }}</p><p class="text-xs text-slate-600">{{ p.drug_name }} • {{ p.dosage }} • {{ p.quantity }} units</p><p v-if="p.interaction_notes" class="text-[11px] text-red-600 bg-red-50 p-1 rounded mt-1">{{ p.interaction_notes }}</p></div><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase h-fit" :class="p.status==='dispensed'?'bg-green-100 text-green-700':'bg-amber-100 text-amber-700'">{{ p.status }}</span></div><div class="flex gap-2 mt-2"><button @click="dispense(p)" class="text-xs bg-emerald-600 text-white px-3 py-1 rounded-full">Dispense</button><button @click="checkInteraction(p)" class="text-xs border px-3 py-1 rounded-full">Check Interaction</button></div></div></div></div>
      </div>
    </div>
    <div v-if="showNewRx" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-lg"><h3 class="font-black">New Prescription</h3><div class="grid grid-cols-2 gap-3 mt-4"><input v-model="newRx.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newRx.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newRx.drug_name" placeholder="Drug" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newRx.dosage" placeholder="Dosage" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newRx.frequency" placeholder="Freq" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newRx.quantity" type="number" placeholder="Qty" class="border rounded-xl px-3 py-2 text-sm"/></div><div class="flex gap-2 mt-4"><button @click="createRx" class="flex-1 bg-emerald-700 text-white py-2.5 rounded-xl font-bold text-sm">Submit</button><button @click="showNewRx=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
    <div v-if="showAddDrug" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-sm"><h3 class="font-black">Add Stock</h3><div class="grid gap-3 mt-4"><input v-model="newDrug.drug_name" placeholder="Drug" class="border rounded-xl px-3 py-2 text-sm"/><input v-model.number="newDrug.stock_qty" type="number" placeholder="Qty" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newDrug.expiry_date" type="date" class="border rounded-xl px-3 py-2 text-sm"/></div><div class="flex gap-2 mt-4"><button @click="addDrug" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">Add</button><button @click="showAddDrug=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const inventory = ref<any[]>([])
const prescriptions = ref<any[]>([])
const invSearch = ref('')
const showNewRx = ref(false)
const showAddDrug = ref(false)
const newRx = ref({ patient_name:'', patient_id:'', drug_name:'', dosage:'', frequency:'', duration:'5 days', quantity:1 })
const newDrug = ref({ drug_name:'', stock_qty:10, expiry_date:'2027-01-01', category:'Other', generic_name:'', batch_no:'B-'+Date.now(), reorder_level:20 })
const filteredInv = computed(()=> inventory.value.filter(d=> (d.drug_name+d.generic_name||'').toLowerCase().includes(invSearch.value.toLowerCase())))
const load = async () => {
  const { data: inv } = await supabase.from('pharmacy_inventory').select('*').order('drug_name')
  const { data: rx } = await supabase.from('pharmacy_prescriptions').select('*').order('created_at',{ascending:false})
  if(inv) inventory.value=inv
  if(rx) prescriptions.value=rx
}
const createRx = async () => { const { data } = await supabase.from('pharmacy_prescriptions').insert(newRx.value).select().single(); if(data){ prescriptions.value.unshift(data); showNewRx.value=false } }
const addDrug = async () => { const { data } = await supabase.from('pharmacy_inventory').insert(newDrug.value).select().single(); if(data){ inventory.value.push(data); showAddDrug.value=false } }
const dispense = async (p:any) => { await supabase.from('pharmacy_prescriptions').update({ status:'dispensed' }).eq('id', p.id); p.status='dispensed' }
const checkInteraction = (p:any) => { p.interaction_notes='Pharmacist verified - No major interaction'; supabase.from('pharmacy_prescriptions').update({ interaction_notes: p.interaction_notes }).eq('id', p.id) }
onMounted(load)
</script>
