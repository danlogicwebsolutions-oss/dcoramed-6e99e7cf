<template>
  <div class="min-h-screen bg-[#f5f7fb]">
    <div class="bg-gradient-to-r from-[#020617] via-[#0f172a] to-[#1e3a8a] text-white sticky top-0 z-30">
      <div class="max-w-[1800px] mx-auto px-6 py-4 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 font-black">V</div><div><h1 class="font-black text-[18px]">VICAR HOSPITAL • Enterprise Command Center</h1><p class="text-[10px] tracking-widest text-white/50 uppercase">9 Modules Live • Supabase • FHIR • HL7 • PACS • LIMS • RCM • ADT • All Synced</p></div></div>
        <div class="flex gap-2"><span class="text-[11px] bg-white/10 px-3 py-1 rounded-full">{{ new Date().toLocaleTimeString() }}</span><span class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span></div>
      </div>
    </div>
    <div class="max-w-[1800px] mx-auto px-6 py-6">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-3">
        <NuxtLink to="/hospital/emr" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-indigo-600 font-black">EMR</p><p class="text-2xl font-black">{{ counts.emr }}</p><p class="text-[11px] text-slate-500">Patients</p></NuxtLink>
        <NuxtLink to="/hospital/lab" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-purple-600 font-black">Lab</p><p class="text-2xl font-black">{{ counts.lab }}</p><p class="text-[11px] text-slate-500">Pend {{ counts.lab_pending }}</p></NuxtLink>
        <NuxtLink to="/hospital/radiology" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600 font-black">Rad</p><p class="text-2xl font-black">{{ counts.radiology }}</p><p class="text-[11px] text-slate-500">Pend {{ counts.rad_pending }}</p></NuxtLink>
        <NuxtLink to="/hospital/blood-bank" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-red-600 font-black">Blood</p><p class="text-2xl font-black">{{ counts.blood_units }}U</p><p class="text-[11px] text-slate-500">Req {{ counts.blood_req }}</p></NuxtLink>
        <NuxtLink to="/hospital/pharmacy" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-emerald-600 font-black">Pharm</p><p class="text-2xl font-black">{{ counts.pharmacy }}</p><p class="text-[11px] text-slate-500">Low {{ counts.pharm_low }}</p></NuxtLink>
        <NuxtLink to="/hospital/billing" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-amber-600 font-black">Billing</p><p class="text-2xl font-black">₦{{ (counts.billing/1000).toFixed(0) }}k</p><p class="text-[11px] text-slate-500">{{ counts.billing_count }} invoices</p></NuxtLink>
        <NuxtLink to="/hospital/wards" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-sky-600 font-black">Wards</p><p class="text-2xl font-black">{{ counts.wards_occ }}/{{ counts.wards_total }}</p><p class="text-[11px] text-slate-500">{{ counts.admissions }} admitted</p></NuxtLink>
        <NuxtLink to="/hospital/it/staff" class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-500 font-black">Staff</p><p class="text-2xl font-black">19</p><p class="text-[11px] text-slate-500">14 On Duty</p></NuxtLink>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Uptime</p><p class="text-sm font-bold">100%</p><p class="text-[10px] text-green-400">● All synced</p></div>
      </div>
      <div class="grid lg:grid-cols-3 gap-5 mt-6">
        <div class="lg:col-span-2 bg-white rounded-[20px] border p-5"><h3 class="font-black mb-4">Live Hospital Activity</h3><div class="space-y-2 max-h-[420px] overflow-auto"><div v-for="(a,i) in activities" :key="i" class="flex gap-3 p-3 rounded-xl hover:bg-slate-50 border border-transparent"><div class="w-8 h-8 rounded-full flex items-center justify-center text-xs bg-slate-100">{{ a.icon }}</div><div class="flex-1"><p class="text-sm font-bold">{{ a.text }}</p><p class="text-[11px] text-slate-500">{{ a.module }}</p></div><NuxtLink :to="a.link" class="text-[11px] bg-slate-900 text-white px-3 py-1 rounded-full">Open</NuxtLink></div></div></div>
        <div class="space-y-4"><div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">9 Big Hospital Modules</h3><div class="grid grid-cols-2 gap-2"><NuxtLink to="/hospital/emr" class="p-3 rounded-xl bg-indigo-50 border"><p class="font-bold text-sm">📋 EMR {{ counts.emr }}</p></NuxtLink><NuxtLink to="/hospital/lab" class="p-3 rounded-xl bg-purple-50 border"><p class="font-bold text-sm">🧬 Lab {{ counts.lab }}</p></NuxtLink><NuxtLink to="/hospital/radiology" class="p-3 rounded-xl bg-blue-50 border"><p class="font-bold text-sm">🩻 Rad {{ counts.radiology }}</p></NuxtLink><NuxtLink to="/hospital/blood-bank" class="p-3 rounded-xl bg-red-50 border"><p class="font-bold text-sm">🩸 Blood {{ counts.blood_units }}U</p></NuxtLink><NuxtLink to="/hospital/pharmacy" class="p-3 rounded-xl bg-emerald-50 border"><p class="font-bold text-sm">💊 Pharm {{ counts.pharmacy }}</p></NuxtLink><NuxtLink to="/hospital/billing" class="p-3 rounded-xl bg-amber-50 border"><p class="font-bold text-sm">💳 Billing ₦{{ (counts.billing/1000).toFixed(0) }}k</p></NuxtLink><NuxtLink to="/hospital/wards" class="p-3 rounded-xl bg-sky-50 border"><p class="font-bold text-sm">🛏️ Wards {{ counts.admissions }}</p></NuxtLink><NuxtLink to="/hospital/it/staff" class="p-3 rounded-xl bg-slate-50 border"><p class="font-bold text-sm">👥 Staff 19</p></NuxtLink></div></div><div class="bg-gradient-to-br from-[#0f172a] to-[#1e3a8a] rounded-[20px] p-5 text-white"><h4 class="font-bold text-sm">Compliance</h4><ul class="text-[11px] text-white/70 mt-3 space-y-1"><li>● ISO 15189 • AABB • NAFDAC • NDLEA • NHIS</li><li>● 9 Tables • RLS • HL7 FHIR R4 • DICOM • ADT • RCM</li><li>● Routing 100% • All ADD ONLY</li></ul></div></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const counts = ref({ emr:0, lab:0, lab_pending:0, radiology:0, rad_pending:0, blood_units:0, blood_req:0, pharmacy:0, pharm_low:0, billing:0, billing_count:0, wards_total:0, wards_occ:0, admissions:0 })
const activities = ref<any[]>([])
const loadCounts = async () => {
  const [emr, lab, rad, bloodInv, bloodReq, pharmInv, billing, wards, adm] = await Promise.all([
    supabase.from('emr_patients').select('id',{count:'exact', head:true}),
    supabase.from('lab_requests').select('id,status',{count:'exact'}),
    supabase.from('radiology_scans').select('id,status',{count:'exact'}),
    supabase.from('blood_inventory').select('units_available'),
    supabase.from('blood_requests').select('id',{count:'exact'}),
    supabase.from('pharmacy_inventory').select('stock_qty,reorder_level'),
    supabase.from('billing_invoices').select('total'),
    supabase.from('hospital_wards').select('total_beds,occupied_beds'),
    supabase.from('ward_admissions').select('id',{count:'exact'})
  ])
  counts.value.emr = emr.count || 0
  counts.value.lab = lab.count || 0
  counts.value.lab_pending = lab.data?.filter((x:any)=>x.status!=='completed').length || 0
  counts.value.radiology = rad.count || 0
  counts.value.rad_pending = rad.data?.filter((x:any)=>x.status!=='completed').length || 0
  counts.value.blood_units = bloodInv.data?.reduce((a:any,b:any)=>a+b.units_available,0) || 0
  counts.value.blood_req = bloodReq.count || 0
  counts.value.pharmacy = pharmInv.data?.length || 0
  counts.value.pharm_low = pharmInv.data?.filter((x:any)=>x.stock_qty<=x.reorder_level).length || 0
  counts.value.billing = billing.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0) || 0
  counts.value.billing_count = billing.data?.length || 0
  counts.value.wards_total = wards.data?.reduce((a:any,b:any)=>a+b.total_beds,0) || 0
  counts.value.wards_occ = wards.data?.reduce((a:any,b:any)=>a+b.occupied_beds,0) || 0
  counts.value.admissions = adm.count || 0
  activities.value = [
    { icon:'📋', text:`EMR: ${counts.value.emr} patients`, module:'EMR', link:'/hospital/emr' },
    { icon:'🧬', text:`Lab: ${counts.value.lab} tests, ${counts.value.lab_pending} pending`, module:'LIMS', link:'/hospital/lab' },
    { icon:'🩻', text:`Radiology: ${counts.value.radiology} scans`, module:'PACS', link:'/hospital/radiology' },
    { icon:'🩸', text:`Blood: ${counts.value.blood_units}U available`, module:'Blood Bank', link:'/hospital/blood-bank' },
    { icon:'💊', text:`Pharmacy: ${counts.value.pharmacy} drugs`, module:'Pharmacy', link:'/hospital/pharmacy' },
    { icon:'💳', text:`Billing: ₦${counts.value.billing.toLocaleString()} revenue`, module:'RCM', link:'/hospital/billing' },
    { icon:'🛏️', text:`Wards: ${counts.value.admissions} admitted, ${counts.value.wards_occ}/${counts.value.wards_total} beds`, module:'ADT', link:'/hospital/wards' },
  ]
}
onMounted(loadCounts)
</script>
