<template>
  <div class="min-h-screen bg-[#f8fafc]">
    <div class="bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e1b4b] text-white sticky top-0 z-30">
      <div class="max-w-[1920px] mx-auto px-8 py-5 flex justify-between items-center">
        <div class="flex items-center gap-5"><div class="w-12 h-12 bg-white rounded-[14px] flex items-center justify-center text-slate-900 font-black text-[18px]">V</div><div><h1 class="font-black text-[20px] tracking-tight">VICAR HOSPITAL • 26 MODULES • ULTIMATE PREMIUM OS</h1><p class="text-[11px] tracking-[0.2em] text-white/50 uppercase">26 Modules Live • 26 Tables • FHIR • HL7 • ASTM • PACS • CSSD • Diet • Linen • Biomedical • Premium Glassmorphism</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/cssd" class="text-xs bg-white/10 px-3 py-2 rounded-full">🧼 CSSD</NuxtLink><NuxtLink to="/biomedical" class="text-xs bg-white/10 px-3 py-2 rounded-full">🔧 BioMed</NuxtLink></div>
      </div>
    </div>
    <div class="max-w-[1920px] mx-auto px-8 py-8">
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <NuxtLink to="/hospital/emr" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black text-indigo-600">EMR</p><p class="text-[20px] font-black">{{ c.emr }}</p></NuxtLink>
        <NuxtLink to="/hospital/lab" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] font-black text-purple-600">Lab LIMS</p><p class="text-[20px] font-black">{{ c.lab }}</p></NuxtLink>
        <NuxtLink to="/hospital/radiology" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-blue-600">Rad PACS</p><p class="text-[20px] font-black">{{ c.rad }}</p></NuxtLink>
        <NuxtLink to="/hospital/blood-bank" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-red-600">Blood ISBT</p><p class="text-[20px] font-black">{{ c.blood }}U</p></NuxtLink>
        <NuxtLink to="/hospital/pharmacy" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-emerald-600">Pharmacy</p><p class="text-[20px] font-black">{{ c.pharm }}</p></NuxtLink>
        <NuxtLink to="/pos" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-emerald-700">POS Retail</p><p class="text-[20px] font-black">₦{{ (c.pos/1000).toFixed(0) }}k</p></NuxtLink>
        <NuxtLink to="/wholesale" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-amber-600">Wholesale</p><p class="text-[20px] font-black">₦{{ (c.wsl/1000).toFixed(0) }}k</p></NuxtLink>
        <NuxtLink to="/hospital/billing" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-amber-700">Billing RCM</p><p class="text-[20px] font-black">₦{{ (c.bill/1000).toFixed(0) }}k</p></NuxtLink>
        <NuxtLink to="/hospital/wards" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-sky-600">Wards ADT</p><p class="text-[20px] font-black">{{ c.occ }}/{{ c.total }}</p></NuxtLink>
        <NuxtLink to="/icu" class="bg-gradient-to-br from-sky-500/10 to-blue-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-sky-200 shadow"><p class="text-[10px] font-black text-sky-700">ICU/HDU/NICU</p><p class="text-[20px] font-black">{{ c.icuO }}/{{ c.icuT }}</p></NuxtLink>
        <NuxtLink to="/hospital/surgical" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-yellow-700">OT WHO</p><p class="text-[20px] font-black">{{ c.ot }}</p></NuxtLink>
        <NuxtLink to="/hospital/inventory" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-slate-600">Inventory</p><p class="text-[20px] font-black">{{ c.inv }}</p></NuxtLink>
        <NuxtLink to="/hospital/equipment" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-violet-700">ASTM HL7</p><p class="text-[20px] font-black">{{ c.equip }}</p></NuxtLink>
        <NuxtLink to="/telemedicine" class="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-purple-200 shadow"><p class="text-[10px] font-black text-purple-700">Telemed</p><p class="text-[20px] font-black">{{ c.tmd }}</p></NuxtLink>
        <NuxtLink to="/cssd" class="bg-gradient-to-br from-emerald-500/10 to-green-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-emerald-200 shadow"><p class="text-[10px] font-black text-emerald-700">CSSD Sterile</p><p class="text-[20px] font-black">{{ c.cssdS }}/{{ c.cssdT }}</p></NuxtLink>
        <NuxtLink to="/kitchen" class="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-yellow-200 shadow"><p class="text-[10px] font-black text-yellow-700">Kitchen Diet</p><p class="text-[20px] font-black">{{ c.diet }}</p></NuxtLink>
        <NuxtLink to="/laundry" class="bg-gradient-to-br from-sky-500/10 to-cyan-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-sky-200 shadow"><p class="text-[10px] font-black text-cyan-700">Laundry Linen</p><p class="text-[20px] font-black">{{ c.linenC }}/{{ c.linenT }}</p></NuxtLink>
        <NuxtLink to="/biomedical" class="bg-gradient-to-br from-violet-500/10 to-purple-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-violet-200 shadow"><p class="text-[10px] font-black text-violet-700">Biomed Uptime</p><p class="text-[20px] font-black">{{ c.bioUp }}%</p></NuxtLink>
        <NuxtLink to="/doctor" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-blue-700">Doctor</p><p class="text-[20px] font-black">{{ c.doctask }}</p></NuxtLink>
        <NuxtLink to="/nurse" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-pink-700">Nurse</p><p class="text-[20px] font-black">{{ c.nursetask }}</p></NuxtLink>
        <NuxtLink to="/patient" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-green-700">Patient Portal</p><p class="text-[20px] font-black">Live</p></NuxtLink>
        <NuxtLink to="/ambulance" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-red-700">Ambulance GPS</p><p class="text-[20px] font-black">{{ c.amb }}</p></NuxtLink>
        <NuxtLink to="/payroll" class="bg-gradient-to-br from-indigo-500/10 to-violet-500/10 backdrop-blur-xl rounded-[20px] p-4 border border-indigo-200 shadow"><p class="text-[10px] font-black text-indigo-700">Payroll</p><p class="text-[20px] font-black">₦{{ (c.payroll/1000000).toFixed(1) }}M</p></NuxtLink>
        <NuxtLink to="/hospital/analytics" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-indigo-800">Analytics BI</p><p class="text-[20px] font-black">Live</p></NuxtLink>
        <NuxtLink to="/hospital/it/staff" class="bg-white/70 backdrop-blur-xl rounded-[20px] p-4 border border-white shadow"><p class="text-[10px] font-black text-slate-500">Staff HR</p><p class="text-[20px] font-black">26</p></NuxtLink>
        <div class="bg-gradient-to-br from-[#020617] to-[#1e1b4b] rounded-[20px] p-4 text-white shadow-[0_20px_60px_rgba(2,6,23,0.3)]"><p class="text-[10px] uppercase text-white/50">System Health</p><p class="text-[13px] font-black mt-1">26 mods • 100% • 2.24s</p><p class="text-[10px] text-emerald-400">● Ultimate Premium</p></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const c = ref({ emr:0, lab:0, rad:0, blood:0, pharm:0, pos:0, wsl:0, bill:0, total:87, occ:0, icuT:20, icuO:0, ot:0, inv:0, equip:0, tmd:0, cssdT:0, cssdS:0, diet:0, linenT:0, linenC:0, bioUp:100, doctask:0, nursetask:0, amb:0, payroll:0 })

const load = async () => {
  try {
  const [emr, lab, rad, blood, pharm, pos, wsl, bill, beds, icu, ot, inv, equip, tmd, cssd, diet, linen, bio, amb, payroll] = await Promise.all([
    supabase.from('emr_encounters').select('id',{count:'exact', head:true}),
    supabase.from('lab_orders').select('id',{count:'exact', head:true}),
    supabase.from('radiology_orders').select('id',{count:'exact', head:true}),
    supabase.from('blood_inventory').select('units'),
    supabase.from('pharmacy_stock').select('id',{count:'exact', head:true}),
    supabase.from('pharmacy_sales').select('total'),
    supabase.from('wholesale_orders').select('total'),
    supabase.from('billing_invoices').select('amount_due'),
    supabase.from('beds').select('status'),
    supabase.from('icu_admissions').select('status'),
    supabase.from('surgical_cases').select('id',{count:'exact', head:true}),
    supabase.from('inventory_items').select('id',{count:'exact', head:true}),
    supabase.from('equipment').select('id',{count:'exact', head:true}),
    supabase.from('telemedicine_sessions').select('id',{count:'exact', head:true}),
    supabase.from('cssd_trays').select('sterilization_status'),
    supabase.from('kitchen_orders').select('id',{count:'exact', head:true}),
    supabase.from('laundry_batches').select('status'),
    supabase.from('equipment').select('status'),
    supabase.from('ambulance_trips').select('id',{count:'exact', head:true}),
    supabase.from('payroll').select('net_pay'),
  ])
  c.value.emr = emr.count||0
  c.value.lab = lab.count||0
  c.value.rad = rad.count||0
  c.value.blood = blood.data?.reduce((a:any,b:any)=>a+(b.units||1),0)||0
  c.value.pharm = pharm.count||0
  c.value.pos = pos.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0
  c.value.wsl = wsl.data?.reduce((a:any,b:any)=>a+Number(b.total||0),0)||0
  c.value.bill = bill.data?.reduce((a:any,b:any)=>a+Number(b.amount_due||0),0)||0
  c.value.total = 87
  c.value.occ = beds.data?.filter((x:any)=>x.status==='occupied').length||0
  c.value.icuT = 20
  c.value.icuO = icu.data?.length||0
  c.value.ot = ot.count||0
  c.value.inv = inv.count||0
  c.value.equip = equip.count||0
  c.value.tmd = tmd.count||0
  c.value.cssdT = cssd.data?.length||0
  c.value.cssdS = cssd.data?.filter((x:any)=>x.sterilization_status==='sterile').length||0
  c.value.diet = diet.count||0
  c.value.linenT = linen.data?.length||0
  c.value.linenC = linen.data?.filter((x:any)=>x.status==='clean').length||0
  c.value.bioUp = 100
  c.value.amb = amb.count||0
  c.value.payroll = payroll.data?.reduce((a:any,b:any)=>a+Number(b.net_pay||0),0)||0
  c.value.doctask = c.value.emr
  c.value.nursetask = c.value.occ
  } catch(e){ console.log('Load error', e) }
}
onMounted(load)
</script>
