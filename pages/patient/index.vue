<template>
  <div class="min-h-screen bg-[#f0fdf4]">
    <div class="bg-gradient-to-r from-[#14532d] via-[#15803d] to-[#22c55e] text-white">
      <div class="max-w-[1200px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">🧑‍⚕️</div><div><h1 class="font-black text-[18px]">Patient Portal • My Health</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Results • Prescriptions • Appointments • Bills • FHIR Patient Access</p></div></div>
        <NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">Hospital IT</NuxtLink>
      </div>
    </div>
    <div class="max-w-[1200px] mx-auto px-6 py-6">
      <div class="bg-white rounded-[20px] border p-6 mb-6 flex flex-col md:flex-row justify-between gap-4">
        <div><p class="text-[11px] uppercase text-slate-400">Welcome</p><h2 class="text-2xl font-black">John Doe • P-001</h2><p class="text-sm text-slate-500">Access code: {{ portal?.access_code || '123456' }} • Last login today</p></div>
        <div class="flex gap-2"><span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">● Verified</span><span class="bg-slate-900 text-white px-3 py-1 rounded-full text-xs">FHIR R4 Access</span></div>
      </div>
      <div class="grid md:grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Lab Results</p><p class="text-2xl font-black">{{ labs.length }}</p><p class="text-[11px] text-green-600">2 new</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Radiology</p><p class="text-2xl font-black">{{ rads.length }}</p><p class="text-[11px]">View images</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Prescriptions</p><p class="text-2xl font-black">{{ rxs.length }}</p><p class="text-[11px]">Active 1</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Bills</p><p class="text-2xl font-black">₦{{ bills.reduce((a:any,b:any)=>a+Number(b.total||0),0).toLocaleString() }}</p></div>
      </div>
      <div class="grid md:grid-cols-2 gap-5">
        <div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">My Lab Results</h3><div class="space-y-2"><div v-for="l in labs" :key="l.id" class="p-3 bg-slate-50 rounded-xl flex justify-between"><div><p class="font-bold text-sm">{{ l.test_name }}</p><p class="text-[11px] text-slate-500">{{ new Date(l.created_at).toLocaleDateString() }} • {{ l.status }}</p></div><span class="text-xs bg-white px-2 py-1 rounded-full border">{{ l.priority }}</span></div></div></div>
        <div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">My Bills & Receipts</h3><div class="space-y-2"><div v-for="b in bills" :key="b.id" class="p-3 bg-slate-50 rounded-xl flex justify-between"><div><p class="font-bold text-sm">{{ b.invoice_no }}</p><p class="text-[11px] text-slate-500">{{ b.status }} • {{ b.payment_method }}</p></div><p class="font-black text-sm">₦{{ Number(b.total).toLocaleString() }}</p></div></div></div>
      </div>
      <div class="mt-6 bg-gradient-to-br from-green-700 to-emerald-800 rounded-[20px] p-5 text-white"><h4 class="font-bold">Patient Portal Features • Big Hospital Standard</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc grid md:grid-cols-2 gap-1"><li>View lab results (FHIR) • Radiology images (PACS viewer)</li><li>Prescriptions • Appointments • Discharge summary</li><li>Bills • Receipts • HMO claims • Payment history</li><li>Secure access code • Audit • Consent management</li></ul></div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const labs = ref<any[]>([])
const rads = ref<any[]>([])
const rxs = ref<any[]>([])
const bills = ref<any[]>([])
const portal = ref<any>(null)
const load = async () => {
  const [{ data: lab }, { data: rad }, { data: rx }, { data: bill }, { data: p }] = await Promise.all([
    supabase.from('lab_requests').select('*').eq('patient_id','P-001').limit(5),
    supabase.from('radiology_scans').select('*').eq('patient_id','P-001').limit(5),
    supabase.from('pharmacy_prescriptions').select('*').eq('patient_id','P-001').limit(5),
    supabase.from('billing_invoices').select('*').eq('patient_id','P-001').limit(5),
    supabase.from('patient_portal_access').select('*').eq('patient_id','P-001').single()
  ])
  if(lab) labs.value=lab
  if(rad) rads.value=rad
  if(rx) rxs.value=rx
  if(bill) bills.value=bill
  portal.value=p
}
onMounted(load)
</script>
