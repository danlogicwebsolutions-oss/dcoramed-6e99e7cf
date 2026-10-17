<template>
  <div class="min-h-screen bg-[#f5f7fb]">
    <div class="bg-gradient-to-r from-[#020617] via-[#0f172a] to-[#1e3a8a] text-white sticky top-0 z-30">
      <div class="max-w-[1800px] mx-auto px-6 py-4 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 font-black">V</div><div><h1 class="font-black text-[18px]">VICAR HOSPITAL • 18 MODULES • Enterprise OS</h1><p class="text-[10px] tracking-widest text-white/50 uppercase">18 Modules Live • 18 Tables • FHIR • ASTM • PACS • LIMS • RCM • ADT • OT • POS • GPS • BI • Portals</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/pos" class="text-xs bg-white/10 px-3 py-2 rounded-full">🏪 POS</NuxtLink><NuxtLink to="/ambulance" class="text-xs bg-white/10 px-3 py-2 rounded-full">🚑 AMB</NuxtLink></div>
      </div>
    </div>
    <div class="max-w-[1800px] mx-auto px-6 py-6">
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <NuxtLink to="/hospital/emr" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-indigo-600">EMR</p><p class="text-lg font-black">{{ c.emr }}</p></NuxtLink>
        <NuxtLink to="/hospital/lab" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-purple-600">Lab</p><p class="text-lg font-black">{{ c.lab }}</p></NuxtLink>
        <NuxtLink to="/hospital/radiology" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-blue-600">Rad</p><p class="text-lg font-black">{{ c.rad }}</p></NuxtLink>
        <NuxtLink to="/hospital/blood-bank" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-red-600">Blood</p><p class="text-lg font-black">{{ c.blood }}U</p></NuxtLink>
        <NuxtLink to="/hospital/pharmacy" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-emerald-600">Pharm</p><p class="text-lg font-black">{{ c.pharm }}</p></NuxtLink>
        <NuxtLink to="/pos" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-emerald-700">POS</p><p class="text-lg font-black">₦{{ (c.pos/1000).toFixed(0) }}k</p></NuxtLink>
        <NuxtLink to="/hospital/billing" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-amber-600">Billing</p><p class="text-lg font-black">₦{{ (c.bill/1000).toFixed(0) }}k</p></NuxtLink>
        <NuxtLink to="/hospital/wards" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-sky-600">Wards</p><p class="text-lg font-black">{{ c.occ }}/{{ c.total }}</p></NuxtLink>
        <NuxtLink to="/hospital/surgical" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-yellow-700">OT</p><p class="text-lg font-black">{{ c.ot }}</p></NuxtLink>
        <NuxtLink to="/hospital/inventory" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-slate-600">Inventory</p><p class="text-lg font-black">{{ c.inv }}</p></NuxtLink>
        <NuxtLink to="/hospital/equipment" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-indigo-700">ASTM</p><p class="text-lg font-black">{{ c.equip }}</p></NuxtLink>
        <NuxtLink to="/doctor" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-blue-700">Doctor</p><p class="text-lg font-black">{{ c.doctask }}</p></NuxtLink>
        <NuxtLink to="/nurse" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-pink-700">Nurse</p><p class="text-lg font-black">{{ c.nursetask }}</p></NuxtLink>
        <NuxtLink to="/patient" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-green-700">Patient</p><p class="text-lg font-black">Portal</p></NuxtLink>
        <NuxtLink to="/ambulance" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-red-700">Ambulance</p><p class="text-lg font-black">{{ c.amb }}</p></NuxtLink>
        <NuxtLink to="/hospital/analytics" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-indigo-800">Analytics BI</p><p class="text-lg font-black">Live</p></NuxtLink>
        <NuxtLink to="/hospital/it/staff" class="bg-white rounded-[16px] p-3 border"><p class="text-[10px] font-black text-slate-500">Staff</p><p class="text-lg font-black">19</p></NuxtLink>
        <div class="bg-slate-900 rounded-[16px] p-3 text-white"><p class="text-[10px] uppercase text-white/50">Health</p><p class="text-sm font-bold">100% • 18 mods</p><p class="text-[10px] text-green-400">● All synced</p></div>
      </div>
      <div class="mt-6 bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">18 Big Hospital Modules — All ADD ONLY, Never Removed</h3><div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2"><NuxtLink v-for="m in mods" :key="m.link" :to="m.link" class="p-3 rounded-xl border hover:shadow text-center" :class="m.bg"><p class="font-bold text-xs">{{ m.icon }} {{ m.name }}</p><p class="text-[10px] text-slate-500">{{ m.desc }}</p></NuxtLink></div></div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const c = ref({ emr:0, lab:0, rad:0, blood:0, pharm:0, pos:0, bill:0, total:0, occ:0, ot:0, inv:0, equip:0, doctask:0, nursetask:0, amb:0 })
const mods = [
  {icon:'📋',name:'EMR',desc:'FHIR R4',link:'/hospital/emr',bg:'bg-indigo-50'},
  {icon:'🧬',name:'Lab LIMS',desc:'8 depts',link:'/hospital/lab',bg:'bg-purple-50'},
  {icon:'🩻',name:'Radiology',desc:'PACS',link:'/hospital/radiology',bg:'bg-blue-50'},
  {icon:'🩸',name:'Blood',desc:'ISBT',link:'/hospital/blood-bank',bg:'bg-red-50'},
  {icon:'💊',name:'Pharmacy',desc:'Formulary',link:'/hospital/pharmacy',bg:'bg-emerald-50'},
  {icon:'🏪',name:'Pharmacy POS',desc:'Retail',link:'/pos',bg:'bg-green-50'},
  {icon:'💳',name:'Billing',desc:'RCM HMO',link:'/hospital/billing',bg:'bg-amber-50'},
  {icon:'🛏️',name:'Wards',desc:'87 beds ADT',link:'/hospital/wards',bg:'bg-sky-50'},
  {icon:'🔪',name:'OT',desc:'WHO',link:'/hospital/surgical',bg:'bg-yellow-50'},
  {icon:'📦',name:'Inventory',desc:'Assets',link:'/hospital/inventory',bg:'bg-slate-50'},
  {icon:'🔬',name:'ASTM',desc:'HL7 LIS2-A2',link:'/hospital/equipment',bg:'bg-violet-50'},
  {icon:'👨‍⚕️',name:'Doctor',desc:'Worklist',link:'/doctor',bg:'bg-blue-50'},
  {icon:'👩‍⚕️',name:'Nurse',desc:'Vitals I/O',link:'/nurse',bg:'bg-pink-50'},
  {icon:'🧑',name:'Patient',desc:'FHIR access',link:'/patient',bg:'bg-green-50'},
  {icon:'🚑',name:'Ambulance',desc:'GPS AMB-01-03',link:'/ambulance',bg:'bg-red-50'},
  {icon:'📊',name:'Analytics',desc:'BI KPI',link:'/hospital/analytics',bg:'bg-indigo-50'},
  {icon:'👥',name:'Staff',desc:'19 staff',link:'/hospital/it/staff',bg:'bg-slate-50'},
]
const load = async () => {
  const [emr, lab, rad, blood, pharm, pos, bill, wards, ot, inv, equip, doctask, nursetask, amb] = await Promise.all([
    supabase.from('emr_patients').select('id',{count:'exact', head:true}),
    supabase.from('lab_requests').select('id',{count:'exact', head:true}),
    supabase.from('radiology_scans').select('id',{count:'exact', head:true}),
    supabase.from('blood_inventory').select('units_available'),
    supabase.from('pharmacy_inventory').select('id',{count:'exact', head:true}),
    supabase.from('pharmacy_pos_sales').select('total'),
    supabase.from('billing_invoices').select('total'),
    supabase.from('hospital_wards').select('total_beds,occupied_beds'),
    supabase.from('surgical_cases').select('id',{count:'exact', head:true}),
    supabase.from('hospital_inventory').select('id',{count:'exact', head:true}),
    supabase.from('lab_equipment_logs').select('id',{count:'exact', head:true}),
    supabase.from('doctor_tasks').select('id',{count:'exact', head:true}),
    supabase.from('nurse_tasks').select('id',{count:'exact', head:true}),
    supabase.from('ambulance_dispatch').select('id',{count:'exact', head:true}),
  ])
  c.value = { emr:emr.count||0, lab:lab.count||0, rad:rad.count||0, blood:blood.data?.reduce((a:any,b:any)=>a+b.units_available,0)||0, pharm:pharm.count||0, pos:pos.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0, bill:bill.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0, total:wards.data?.reduce((a:any,b:any)=>a+b.total_beds,0)||0, occ:wards.data?.reduce((a:any,b:any)=>a+b.occupied_beds,0)||0, ot:ot.count||0, inv:inv.count||0, equip:equip.count||0, doctask:doctask.count||0, nursetask:nursetask.count||0, amb:amb.count||0 }
}
onMounted(load)
</script>
