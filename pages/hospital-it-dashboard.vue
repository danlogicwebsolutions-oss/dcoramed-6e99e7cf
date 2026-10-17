<template>
  <div class="min-h-screen bg-[#f8fafc]">
    <div class="bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e1b4b] text-white sticky top-0 z-30 backdrop-blur-xl">
      <div class="max-w-[1920px] mx-auto px-8 py-5 flex justify-between items-center">
        <div class="flex items-center gap-5"><div class="w-12 h-12 bg-white rounded-[14px] flex items-center justify-center text-slate-900 font-black text-[18px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]">V</div><div><h1 class="font-black text-[20px] tracking-tight">VICAR HOSPITAL • 22 MODULES • PREMIUM ENTERPRISE OS</h1><p class="text-[11px] tracking-[0.2em] text-white/50 uppercase">22 Modules Live • 22 Tables • FHIR • ASTM • PACS • LIMS • RCM • ADT • OT • POS • ICU • TMD • BI • Premium Glassmorphism</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/telemedicine" class="text-xs bg-white/10 backdrop-blur px-4 py-2.5 rounded-full border border-white/10">🩺 TMD</NuxtLink><NuxtLink to="/icu" class="text-xs bg-white/10 backdrop-blur px-4 py-2.5 rounded-full border border-white/10">🏥 ICU</NuxtLink><NuxtLink to="/payroll" class="text-xs bg-white/10 backdrop-blur px-4 py-2.5 rounded-full border border-white/10">💰 Payroll</NuxtLink></div>
      </div>
    </div>
    <div class="max-w-[1920px] mx-auto px-8 py-8">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <NuxtLink to="/hospital/emr" class="group bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_48px_rgba(99,102,241,0.15)] transition-all"><p class="text-[10px] font-black tracking-widest text-indigo-600">EMR</p><p class="text-[20px] font-black mt-1">{{ c.emr }}</p><p class="text-[10px] text-slate-400 mt-1">FHIR R4</p></NuxtLink>
        <NuxtLink to="/hospital/lab" class="group bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-purple-600">Lab</p><p class="text-[20px] font-black mt-1">{{ c.lab }}</p><p class="text-[10px] text-slate-400">LIMS 8 depts</p></NuxtLink>
        <NuxtLink to="/hospital/radiology" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-blue-600">Rad</p><p class="text-[20px] font-black mt-1">{{ c.rad }}</p><p class="text-[10px] text-slate-400">PACS DICOM</p></NuxtLink>
        <NuxtLink to="/hospital/blood-bank" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-red-600">Blood</p><p class="text-[20px] font-black mt-1">{{ c.blood }}U</p><p class="text-[10px] text-slate-400">ISBT 128</p></NuxtLink>
        <NuxtLink to="/hospital/pharmacy" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-emerald-600">Pharm</p><p class="text-[20px] font-black mt-1">{{ c.pharm }}</p><p class="text-[10px] text-slate-400">Formulary</p></NuxtLink>
        <NuxtLink to="/pos" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-emerald-700">POS</p><p class="text-[20px] font-black mt-1">₦{{ (c.pos/1000).toFixed(0) }}k</p><p class="text-[10px] text-slate-400">Retail</p></NuxtLink>
        <NuxtLink to="/wholesale" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-amber-600">Wholesale</p><p class="text-[20px] font-black mt-1">₦{{ (c.wsl/1000).toFixed(0) }}k</p><p class="text-[10px] text-slate-400">Emzor/Fidson</p></NuxtLink>
        <NuxtLink to="/hospital/billing" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-amber-700">Billing</p><p class="text-[20px] font-black mt-1">₦{{ (c.bill/1000).toFixed(0) }}k</p><p class="text-[10px] text-slate-400">RCM HMO</p></NuxtLink>
        <NuxtLink to="/hospital/wards" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-sky-600">Wards</p><p class="text-[20px] font-black mt-1">{{ c.occ }}/{{ c.total }}</p><p class="text-[10px] text-slate-400">ADT 87 beds</p></NuxtLink>
        <NuxtLink to="/icu" class="bg-gradient-to-br from-sky-500/10 to-blue-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-sky-200 shadow-[0_8px_32px_rgba(14,165,233,0.1)]"><p class="text-[10px] font-black tracking-widest text-sky-700">ICU/HDU/NICU</p><p class="text-[20px] font-black mt-1">{{ c.icuO }}/{{ c.icuT }}</p><p class="text-[10px] text-sky-600">Ventilators</p></NuxtLink>
        <NuxtLink to="/hospital/surgical" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-yellow-700">OT</p><p class="text-[20px] font-black mt-1">{{ c.ot }}</p><p class="text-[10px] text-slate-400">WHO</p></NuxtLink>
        <NuxtLink to="/hospital/inventory" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-slate-600">Inventory</p><p class="text-[20px] font-black mt-1">{{ c.inv }}</p><p class="text-[10px] text-slate-400">Assets</p></NuxtLink>
        <NuxtLink to="/hospital/equipment" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-violet-700">ASTM</p><p class="text-[20px] font-black mt-1">{{ c.equip }}</p><p class="text-[10px] text-slate-400">Sysmex Cobas</p></NuxtLink>
        <NuxtLink to="/telemedicine" class="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-purple-200 shadow-[0_8px_32px_rgba(168,85,247,0.1)]"><p class="text-[10px] font-black tracking-widest text-purple-700">Telemed</p><p class="text-[20px] font-black mt-1">{{ c.tmd }}</p><p class="text-[10px] text-purple-600">Video/Audio</p></NuxtLink>
        <NuxtLink to="/doctor" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-blue-700">Doctor</p><p class="text-[20px] font-black mt-1">{{ c.doctask }}</p><p class="text-[10px] text-slate-400">Worklist</p></NuxtLink>
        <NuxtLink to="/nurse" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-pink-700">Nurse</p><p class="text-[20px] font-black mt-1">{{ c.nursetask }}</p><p class="text-[10px] text-slate-400">Vitals I/O</p></NuxtLink>
        <NuxtLink to="/patient" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-green-700">Patient</p><p class="text-[20px] font-black mt-1">Portal</p><p class="text-[10px] text-slate-400">FHIR access</p></NuxtLink>
        <NuxtLink to="/ambulance" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-red-700">Ambulance</p><p class="text-[20px] font-black mt-1">{{ c.amb }}</p><p class="text-[10px] text-slate-400">GPS AMB-01-03</p></NuxtLink>
        <NuxtLink to="/payroll" class="bg-gradient-to-br from-indigo-500/10 to-violet-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-indigo-200 shadow-[0_8px_32px_rgba(99,102,241,0.1)]"><p class="text-[10px] font-black tracking-widest text-indigo-700">Payroll</p><p class="text-[20px] font-black mt-1">₦{{ (c.payroll/1000000).toFixed(1) }}M</p><p class="text-[10px] text-indigo-600">PAYE Pension</p></NuxtLink>
        <NuxtLink to="/hospital/analytics" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-indigo-800">Analytics BI</p><p class="text-[20px] font-black mt-1">Live</p><p class="text-[10px] text-slate-400">KPI</p></NuxtLink>
        <NuxtLink to="/hospital/it/staff" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black tracking-widest text-slate-500">Staff HR</p><p class="text-[20px] font-black mt-1">22</p><p class="text-[10px] text-slate-400">MDCN NMCN</p></NuxtLink>
        <div class="bg-gradient-to-br from-[#020617] to-[#1e1b4b] rounded-[20px] p-4 text-white shadow-[0_20px_60px_rgba(2,6,23,0.3)]"><p class="text-[10px] uppercase tracking-widest text-white/50">System</p><p class="text-[14px] font-black mt-1">22 mods • 100%</p><p class="text-[10px] text-emerald-400">● Premium Live</p></div>
      </div>
      <div class="mt-8 bg-white/60 backdrop-blur-2xl rounded-[32px] border border-white shadow-[0_20px_80px_rgba(0,0,0,0.08)] p-8"><h3 class="font-black text-[18px] tracking-tight">22 Premium Big Hospital Modules — All ADD ONLY, Never Removed — Glassmorphism Enterprise</h3><p class="text-[12px] text-slate-500 mt-2">FHIR R4 • HL7 v2.5 • ASTM E1381/E1394 • DICOM • LIS2-A2 • ISBT 128 • ICD-10 • LOINC • NAFDAC • NDLEA • NHIS • ISO 15189 • AABB • WHO Safe Surgery • APACHE II • Early Warning Score</p><div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mt-6"><NuxtLink v-for="m in mods" :key="m.link" :to="m.link" class="group p-4 rounded-[18px] border border-white bg-white/50 backdrop-blur hover:bg-white hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)] transition-all text-center"><p class="font-bold text-[12px]">{{ m.icon }} {{ m.name }}</p><p class="text-[10px] text-slate-500 mt-1">{{ m.desc }}</p></NuxtLink></div></div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const c = ref({ emr:0, lab:0, rad:0, blood:0, pharm:0, pos:0, wsl:0, bill:0, total:0, occ:0, icuT:0, icuO:0, ot:0, inv:0, equip:0, tmd:0, doctask:0, nursetask:0, amb:0, payroll:0 })
const mods = [
  {icon:'📋',name:'EMR',desc:'FHIR R4',link:'/hospital/emr'},
  {icon:'🧬',name:'Lab',desc:'LIMS QC',link:'/hospital/lab'},
  {icon:'🩻',name:'Rad',desc:'PACS',link:'/hospital/radiology'},
  {icon:'🩸',name:'Blood',desc:'ISBT',link:'/hospital/blood-bank'},
  {icon:'💊',name:'Pharm',desc:'Formulary',link:'/hospital/pharmacy'},
  {icon:'🏪',name:'POS',desc:'Retail',link:'/pos'},
  {icon:'🏭',name:'Wholesale',desc:'Emzor',link:'/wholesale'},
  {icon:'💳',name:'Billing',desc:'RCM',link:'/hospital/billing'},
  {icon:'🛏️',name:'Wards',desc:'87 beds',link:'/hospital/wards'},
  {icon:'🏥',name:'ICU',desc:'ICU/HDU/NICU',link:'/icu'},
  {icon:'🔪',name:'OT',desc:'WHO',link:'/hospital/surgical'},
  {icon:'📦',name:'Inventory',desc:'Assets',link:'/hospital/inventory'},
  {icon:'🔬',name:'ASTM',desc:'HL7',link:'/hospital/equipment'},
  {icon:'🩺',name:'Telemed',desc:'Video',link:'/telemedicine'},
  {icon:'👨‍⚕️',name:'Doctor',desc:'Worklist',link:'/doctor'},
  {icon:'👩‍⚕️',name:'Nurse',desc:'Vitals',link:'/nurse'},
  {icon:'🧑',name:'Patient',desc:'Portal',link:'/patient'},
  {icon:'🚑',name:'Ambulance',desc:'GPS',link:'/ambulance'},
  {icon:'💰',name:'Payroll',desc:'PAYE',link:'/payroll'},
  {icon:'📊',name:'Analytics',desc:'BI',link:'/hospital/analytics'},
  {icon:'👥',name:'Staff',desc:'19 staff',link:'/hospital/it/staff'},
]
const load = async () => {
  const [emr, lab, rad, blood, pharm, pos, wsl, bill, wards, icu, ot, inv, equip, tmd, doctask, nursetask, amb, payroll] = await Promise.all([
    supabase.from('emr_patients').select('id',{count:'exact', head:true}),
    supabase.from('lab_requests').select('id',{count:'exact', head:true}),
    supabase.from('radiology_scans').select('id',{count:'exact', head:true}),
    supabase.from('blood_inventory').select('units_available'),
    supabase.from('pharmacy_inventory').select('id',{count:'exact', head:true}),
    supabase.from('pharmacy_pos_sales').select('total'),
    supabase.from('pharmacy_wholesale').select('total_amount'),
    supabase.from('billing_invoices').select('total'),
    supabase.from('hospital_wards').select('total_beds,occupied_beds'),
    supabase.from('icu_beds').select('status'),
    supabase.from('surgical_cases').select('id',{count:'exact', head:true}),
    supabase.from('hospital_inventory').select('id',{count:'exact', head:true}),
    supabase.from('lab_equipment_logs').select('id',{count:'exact', head:true}),
    supabase.from('telemedicine_sessions').select('id',{count:'exact', head:true}),
    supabase.from('doctor_tasks').select('id',{count:'exact', head:true}),
    supabase.from('nurse_tasks').select('id',{count:'exact', head:true}),
    supabase.from('ambulance_dispatch').select('id',{count:'exact', head:true}),
    supabase.from('hr_payroll').select('net_pay'),
  ])
  c.value = { emr:emr.count||0, lab:lab.count||0, rad:rad.count||0, blood:blood.data?.reduce((a:any,b:any)=>a+b.units_available,0)||0, pharm:pharm.count||0, pos:pos.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0, wsl:wsl.data?.reduce((a:any,b:any)=>a+Number(b.total_amount||0),0)||0, bill:bill.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0, total:wards.data?.reduce((a:any,b:any)=>a+b.total_beds,0)||0, occ:wards.data?.reduce((a:any,b:any)=>a+b.occupied_beds,0)||0, icuT:icu.data?.length||0, icuO:icu.data?.filter((x:any)=>x.status==='occupied').length||0, ot:ot.count||0, inv:inv.count||0, equip:equip.count||0, tmd:tmd.count||0, doctask:doctask.count||0, nursetask:nursetask.count||0, amb:amb.count||0, payroll:payroll.data?.reduce((a:any,b:any)=>a+Number(b.net_pay||0),0)||0 }
}
onMounted(load)
</script>
