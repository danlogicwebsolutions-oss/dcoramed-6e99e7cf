<template>
  <div class="min-h-screen bg-[#fffbeb]">
    <div class="bg-gradient-to-r from-[#422006] via-[#78350f] to-[#d97706] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">💳</div><div><h1 class="font-black text-[18px]">Billing & Revenue Cycle</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Invoices • HMO • Insurance • Cash • Audit • RCM</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT Dashboard</NuxtLink><button @click="showNew=true" class="bg-white text-amber-800 px-5 py-2.5 rounded-full text-sm font-black">+ New Invoice</button></div>
      </div>
    </div>

    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Total Revenue</p><p class="text-xl font-black">₦ {{ totalRevenue.toLocaleString() }}</p><p class="text-[11px] text-slate-500">Today ₦ 125,400</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-amber-600">Pending</p><p class="text-2xl font-black text-amber-600">{{ invoices.filter(i=>i.status==='pending').length }}</p><p class="text-[11px]">₦ {{ pendingAmount.toLocaleString() }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-emerald-600">Paid</p><p class="text-2xl font-black text-emerald-600">{{ invoices.filter(i=>i.status==='paid').length }}</p><p class="text-[11px]">Collection 92%</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600">HMO/Insurance</p><p class="text-2xl font-black">{{ invoices.filter(i=>i.payment_method==='insurance' || i.payment_method==='HMO').length }}</p><p class="text-[11px]">Claims processing</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-purple-600">Discounts</p><p class="text-2xl font-black">₦ {{ invoices.reduce((a,b)=>a+(b.discount||0),0).toLocaleString() }}</p><p class="text-[11px]">Staff • Indigent</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Audit</p><p class="text-sm font-bold">RCM • Daily closure • Zero leak</p><p class="text-[11px] text-green-400">● Balanced</p></div>
      </div>

      <div class="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border overflow-hidden"><div class="p-4 flex justify-between border-b bg-slate-50/50"><h3 class="font-black">Invoices • Linked to EMR, Lab, Radiology, Pharmacy, Wards</h3><input v-model="search" placeholder="Search invoice, patient..." class="px-4 py-2 rounded-full border text-sm w-56"/></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Invoice</th><th class="text-left">Patient</th><th class="text-left">Items</th><th class="text-left">Total</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="inv in filtered" :key="inv.id" class="border-b border-slate-50 hover:bg-slate-50"><td class="p-3"><p class="font-mono font-bold text-xs">{{ inv.invoice_no }}</p><p class="text-[11px] text-slate-400">{{ new Date(inv.created_at).toLocaleDateString() }}</p></td><td class="p-3"><p class="font-bold">{{ inv.patient_name }}</p><p class="text-[11px] text-slate-500">{{ inv.patient_id }} • {{ inv.payment_method }}</p></td><td class="p-3 text-xs">{{ (inv.items||[]).map((i:any)=>i.name).join(', ') || 'Consultation + Lab' }}</td><td class="p-3"><p class="font-black">₦ {{ Number(inv.total).toLocaleString() }}</p><p class="text-[11px] text-slate-500">Paid ₦ {{ Number(inv.amount_paid).toLocaleString() }}</p></td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="inv.status==='paid'?'bg-green-100 text-green-700':inv.status==='pending'?'bg-amber-100 text-amber-700':'bg-blue-100 text-blue-700'">{{ inv.status }}</span></td></tr></tbody></table></div></div>

        <div class="space-y-4">
          <div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">Charge Items (Big Hospital)</h3><ul class="text-[11px] text-slate-600 space-y-1"><li>• Consultation • Lab (auto from lab_requests) • Radiology • Pharmacy • Blood • Ward bed day • Procedure • ICU • Surgery</li><li>• Auto price from service catalog • Tax • HMO tariff • NHIS • Discount approval</li></ul><div class="mt-4 bg-amber-50 rounded-xl p-3 text-[11px]"><p class="font-bold text-amber-800">RCM Workflow</p><p class="text-amber-700/70">Charge capture → Coding → Invoice → Payment → Receipt → Daily closure → Audit</p></div></div>
          <div class="bg-gradient-to-br from-amber-600 to-orange-700 rounded-[20px] p-4 text-white"><h4 class="font-bold text-sm">Big Hospital Features</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc"><li>HMO/Insurance claims • Pre-auth • Capitation</li><li>Deposit management • Advance • Refund</li><li>Receipt printing • Daily income report</li></ul></div>
        </div>
      </div>
    </div>

    <div v-if="showNew" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-lg"><h3 class="font-black">New Invoice</h3><div class="grid grid-cols-2 gap-3 mt-4"><input v-model="newInv.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newInv.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm"/><input v-model.number="newInv.total" type="number" placeholder="Total ₦" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newInv.payment_method" class="border rounded-xl px-3 py-2 text-sm"><option>cash</option><option>card</option><option>transfer</option><option>insurance</option><option>HMO</option></select><select v-model="newInv.status" class="border rounded-xl px-3 py-2 text-sm col-span-2"><option>pending</option><option>paid</option><option>partial</option><option>insurance</option></select></div><div class="flex gap-2 mt-4"><button @click="createInvoice" class="flex-1 bg-amber-700 text-white py-2.5 rounded-xl font-bold text-sm">Create Invoice</button><button @click="showNew=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const invoices = ref<any[]>([])
const search = ref('')
const showNew = ref(false)
const newInv = ref({ patient_name:'', patient_id:'', total:5000, payment_method:'cash', status:'pending', items:[{name:'Consultation'}], subtotal:5000, amount_paid:0 })
const filtered = computed(()=> invoices.value.filter(i=> (i.invoice_no+i.patient_name+i.patient_id).toLowerCase().includes(search.value.toLowerCase())))
const totalRevenue = computed(()=> invoices.value.reduce((a,b)=>a+Number(b.total||0),0))
const pendingAmount = computed(()=> invoices.value.filter(i=>i.status==='pending').reduce((a,b)=>a+Number(b.total||0),0))
const load = async () => { const { data } = await supabase.from('billing_invoices').select('*').order('created_at',{ascending:false}); if(data) invoices.value=data }
const createInvoice = async () => { const payload = { ...newInv.value, subtotal:newInv.value.total, invoice_no:'INV-'+Date.now().toString().slice(-6) }; const { data } = await supabase.from('billing_invoices').insert(payload).select().single(); if(data){ invoices.value.unshift(data); showNew.value=false } }
onMounted(load)
</script>
