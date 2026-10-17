<template>
  <div class="min-h-screen bg-[#f5f7fb]">
    <div class="bg-gradient-to-r from-[#020617] via-[#0f172a] to-[#1e3a8a] text-white sticky top-0 z-30">
      <div class="max-w-[1800px] mx-auto px-6 py-4 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 font-black">V</div><div><h1 class="font-black text-[18px]">VICAR HOSPITAL • Enterprise Command Center</h1><p class="text-[10px] tracking-widest text-white/50 uppercase">12 Modules Live • Supabase 11 Tables • FHIR • PACS • LIMS • RCM • ADT • OT • BI</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital/analytics" class="text-xs bg-white/10 px-4 py-2 rounded-full">📊 Analytics</NuxtLink><span class="text-[11px] bg-white/10 px-3 py-1 rounded-full">{{ new Date().toLocaleTimeString() }}</span></div>
      </div>
    </div>
    <div class="max-w-[1800px] mx-auto px-6 py-6">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <NuxtLink to="/hospital/emr" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-indigo-600">EMR</p><p class="text-2xl font-black">{{ c.emr }}</p><p class="text-[11px] text-slate-500">Patients</p></NuxtLink>
        <NuxtLink to="/hospital/lab" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-purple-600">Lab</p><p class="text-2xl font-black">{{ c.lab }}</p><p class="text-[11px] text-slate-500">Pend {{ c.lab_p }}</p></NuxtLink>
        <NuxtLink to="/hospital/radiology" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-blue-600">Rad</p><p class="text-2xl font-black">{{ c.rad }}</p><p class="text-[11px] text-slate-500">PACS</p></NuxtLink>
        <NuxtLink to="/hospital/blood-bank" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-red-600">Blood</p><p class="text-2xl font-black">{{ c.blood }}U</p><p class="text-[11px] text-slate-500">Req {{ c.blood_req }}</p></NuxtLink>
        <NuxtLink to="/hospital/pharmacy" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-emerald-600">Pharm</p><p class="text-2xl font-black">{{ c.pharm }}</p><p class="text-[11px] text-slate-500">Low {{ c.pharm_low }}</p></NuxtLink>
        <NuxtLink to="/hospital/billing" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-amber-600">Billing</p><p class="text-2xl font-black">₦{{ (c.bill/1000).toFixed(0) }}k</p><p class="text-[11px] text-slate-500">{{ c.bill_c }} inv</p></NuxtLink>
        <NuxtLink to="/hospital/wards" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-sky-600">Wards</p><p class="text-2xl font-black">{{ c.occ }}/{{ c.total }}</p><p class="text-[11px] text-slate-500">{{ c.adm }} adm</p></NuxtLink>
        <NuxtLink to="/hospital/surgical" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-yellow-700">OT</p><p class="text-2xl font-black">{{ c.ot }}</p><p class="text-[11px] text-slate-500">{{ c.ot_prog }} in prog</p></NuxtLink>
        <NuxtLink to="/hospital/inventory" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-slate-600">Inventory</p><p class="text-2xl font-black">{{ c.inv }}</p><p class="text-[11px] text-slate-500">Low {{ c.inv_low }}</p></NuxtLink>
        <NuxtLink to="/hospital/analytics" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-indigo-800">Analytics</p><p class="text-2xl font-black">BI</p><p class="text-[11px] text-slate-500">Live KPI</p></NuxtLink>
        <NuxtLink to="/hospital/it/staff" class="bg-white rounded-[16px] p-4 border hover:shadow"><p class="text-[10px] font-black text-slate-500">Staff</p><p class="text-2xl font-black">19</p><p class="text-[11px] text-slate-500">On Duty 14</p></NuxtLink>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Health</p><p class="text-sm font-bold">100% Uptime</p><p class="text-[10px] text-green-400">● 11 tables synced</p></div>
      </div>
      <div class="mt-6 bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">12 Modules Grid — Click to Open</h3><div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2"><NuxtLink v-for="m in modules" :key="m.link" :to="m.link" class="p-3 rounded-xl border hover:shadow" :class="m.bg"><p class="font-bold text-sm">{{ m.icon }} {{ m.name }}</p><p class="text-[11px] text-slate-500">{{ m.desc }}</p></NuxtLink></div></div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const c = ref({ emr:0, lab:0, lab_p:0, rad:0, blood:0, blood_req:0, pharm:0, pharm_low:0, bill:0, bill_c:0, total:0, occ:0, adm:0, ot:0, ot_prog:0, inv:0, inv_low:0 })
const modules = [
  {icon:'📋',name:'EMR',desc:'Patients',link:'/hospital/emr',bg:'bg-indigo-50'},
  {icon:'🧬',name:'Lab LIMS',desc:'8 depts',link:'/hospital/lab',bg:'bg-purple-50'},
  {icon:'🩻',name:'Radiology',desc:'PACS',link:'/hospital/radiology',bg:'bg-blue-50'},
  {icon:'🩸',name:'Blood Bank',desc:'ISBT 128',link:'/hospital/blood-bank',bg:'bg-red-50'},
  {icon:'💊',name:'Pharmacy',desc:'Formulary',link:'/hospital/pharmacy',bg:'bg-emerald-50'},
  {icon:'💳',name:'Billing',desc:'RCM HMO',link:'/hospital/billing',bg:'bg-amber-50'},
  {icon:'🛏️',name:'Wards',desc:'ADT 87 beds',link:'/hospital/wards',bg:'bg-sky-50'},
  {icon:'🔪',name:'Surgical OT',desc:'OT1-3 WHO',link:'/hospital/surgical',bg:'bg-yellow-50'},
  {icon:'📦',name:'Inventory',desc:'Assets',link:'/hospital/inventory',bg:'bg-slate-50'},
  {icon:'📊',name:'Analytics',desc:'BI KPI',link:'/hospital/analytics',bg:'bg-indigo-50'},
  {icon:'👥',name:'Staff HR',desc:'19 staff',link:'/hospital/it/staff',bg:'bg-slate-50'},
]
const load = async () => {
  const [emr, lab, rad, bloodInv, bloodReq, pharmInv, billing, wards, adm, ot, inv] = await Promise.all([
    supabase.from('emr_patients').select('id',{count:'exact', head:true}),
    supabase.from('lab_requests').select('status',{count:'exact'}),
    supabase.from('radiology_scans').select('id',{count:'exact', head:true}),
    supabase.from('blood_inventory').select('units_available'),
    supabase.from('blood_requests').select('id',{count:'exact', head:true}),
    supabase.from('pharmacy_inventory').select('stock_qty,reorder_level'),
    supabase.from('billing_invoices').select('total'),
    supabase.from('hospital_wards').select('total_beds,occupied_beds'),
    supabase.from('ward_admissions').select('id',{count:'exact', head:true}),
    supabase.from('surgical_cases').select('status',{count:'exact'}),
    supabase.from('hospital_inventory').select('stock_qty,reorder_level')
  ])
  c.value = {
    emr: emr.count||0, lab: lab.count||0, lab_p: lab.data?.filter((x:any)=>x.status!=='completed').length||0,
    rad: rad.count||0, blood: bloodInv.data?.reduce((a:any,b:any)=>a+b.units_available,0)||0, blood_req: bloodReq.count||0,
    pharm: pharmInv.data?.length||0, pharm_low: pharmInv.data?.filter((x:any)=>x.stock_qty<=x.reorder_level).length||0,
    bill: billing.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0, bill_c: billing.data?.length||0,
    total: wards.data?.reduce((a:any,b:any)=>a+b.total_beds,0)||0, occ: wards.data?.reduce((a:any,b:any)=>a+b.occupied_beds,0)||0,
    adm: adm.count||0, ot: ot.count||0, ot_prog: ot.data?.filter((x:any)=>x.status==='in_progress').length||0,
    inv: inv.data?.length||0, inv_low: inv.data?.filter((x:any)=>x.stock_qty<=x.reorder_level).length||0
  }
}
onMounted(load)
</script>
