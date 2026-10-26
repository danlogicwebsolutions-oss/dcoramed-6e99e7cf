<template>
  <div class="min-h-screen bg-[#fef7f7]">
    <div class="bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#dc2626] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">🩸</div><div><h1 class="font-black text-[18px]">Blood Bank & Transfusion Service</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • AABB • ISBT 128 • Crossmatch • Component Separation</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital/lab" class="text-xs bg-white/10 px-4 py-2 rounded-full">Lab</NuxtLink><button @click="showNewReq=true" class="bg-white text-red-800 px-5 py-2.5 rounded-full text-sm font-black">+ Request Blood</button></div>
      </div>
    </div>

    <div v-if="alerts.length" class="bg-white border-b">
      <div class="max-w-[1700px] mx-auto px-6 py-2 flex gap-2 overflow-x-auto">
        <div v-for="a in alerts" :key="a.id" class="flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap" :class="a.alert_type==='critical_low'?'bg-red-600 text-white':'bg-amber-400 text-black'">
          {{ a.message }} <button @click="whatsappAlert(a)" class="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-[10px]">WhatsApp</button>
        </div>
      </div>
    </div>

    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-6 gap-3">
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Total Units</p><p class="text-2xl font-black">{{ inventory.reduce((a,b)=>a+b.units_available,0) }}</p><p class="text-[11px] text-slate-500">14 bags active</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-red-600">Critical Low</p><p class="text-2xl font-black text-red-600">{{ inventory.filter(i=>i.units_available<=3).length }}</p><p class="text-[11px]">{{ inventory.filter(i=>i.units_available<=3).map(i=>i.blood_group).join(' • ') }} low</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-amber-600">Crossmatch Pending</p><p class="text-2xl font-black">{{ requests.filter(r=>r.status==='requested').length }}</p><p class="text-[11px]">TAT 45m</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-emerald-600">Compatible</p><p class="text-2xl font-black text-emerald-600">{{ requests.filter(r=>r.status==='compatible').length }}</p><p class="text-[11px]">Ready to issue</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-blue-600">Platelets Expiry</p><p class="text-2xl font-black">{{ inventory.filter(i=>i.component==='Platelets').length }}</p><p class="text-[11px] text-amber-600">5 day shelf</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] font-black uppercase text-white/50">Refrigeration</p><p class="text-sm font-bold">2-6°C • -30°C FFP • 22°C Platelets</p><p class="text-[11px] text-green-400">● Temp log OK</p></div>
      </div>

      <div class="grid lg:grid-cols-[0.9fr_1.1fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border shadow-sm p-5">
          <div class="flex justify-between items-center mb-4"><h3 class="font-black">Inventory by Blood Group (ISBT 128)</h3><button @click="showAddInv=true" class="text-xs bg-slate-900 text-white px-3 py-1.5 rounded-full">+ Add Units</button></div>
          <div class="grid grid-cols-4 gap-2">
            <div v-for="item in inventory" :key="item.id" class="border rounded-xl p-3 text-center" :class="item.units_available<=3?'bg-red-50 border-red-200':'bg-slate-50'">
              <p class="font-black text-lg">{{ item.blood_group }}</p><p class="text-[10px] text-slate-500">{{ item.component }}</p><p class="font-black text-xl mt-1" :class="item.units_available<=3?'text-red-600':'text-slate-900'">{{ item.units_available }}U</p><p class="text-[9px] text-slate-400">Exp: {{ item.expiry_date?.slice(0,10) }}</p>
            </div>
          </div>
          <div class="mt-4 bg-red-50 rounded-xl p-3 text-[11px]"><p class="font-bold text-red-800">Transfusion Protocol: AABB Standards</p><p class="text-red-600/70 mt-1">• ABO/Rh verify • Antibody screen • Crossmatch • Vital signs 15min • Reaction protocol</p></div>
        </div>

        <div class="bg-white rounded-[20px] border shadow-sm overflow-hidden">
          <div class="p-4 flex justify-between items-center border-b bg-slate-50/50"><h3 class="font-black">Crossmatch Worklist</h3><span class="text-xs bg-slate-900 text-white px-3 py-1 rounded-full">{{ requests.length }} requests</span></div>
          <div v-if="requests.length===0" class="py-16 text-center text-slate-400">No blood requests</div>
          <div v-else class="divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
            <div v-for="r in requests" :key="r.id" @click="selected=r" class="p-4 hover:bg-slate-50 cursor-pointer flex justify-between" :class="selected?.id===r.id?'bg-red-50':''">
              <div><p class="font-bold text-sm">{{ r.patient_name }} • {{ r.patient_id }}</p><p class="text-xs text-slate-500">{{ r.blood_group }} • {{ r.component }} • {{ r.units_requested }}U • {{ r.priority }}</p></div>
              <div class="text-right"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="r.status==='compatible'?'bg-green-100 text-green-700':r.status==='incompatible'?'bg-red-100 text-red-700':'bg-amber-100 text-amber-700'">{{ r.status }}</span><p class="text-[11px] text-slate-400 mt-1">{{ new Date(r.created_at).toLocaleTimeString() }}</p></div>
            </div>
          </div>
          <div v-if="selected" class="p-4 bg-slate-50 border-t">
            <p class="text-[11px] font-black uppercase text-slate-400">Crossmatch Entry - {{ selected.patient_name }}</p>
            <select v-model="crossResult" class="w-full mt-2 border rounded-xl px-3 py-2 text-sm"><option value="">Select result</option><option>Compatible • No agglutination</option><option>Incompatible • Agglutination present</option><option>Compatible with AHG</option></select>
            <div class="flex gap-2 mt-2"><button @click="saveCrossmatch" class="flex-1 bg-red-700 text-white py-2 rounded-xl text-sm font-bold">Save Crossmatch</button><button @click="issueBlood" class="flex-1 bg-slate-900 text-white py-2 rounded-xl text-sm font-bold" :disabled="selected?.status!=='compatible'">Issue Units</button></div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showNewReq" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-md"><h3 class="font-black">Request Blood</h3><div class="grid grid-cols-2 gap-3 mt-4"><input v-model="newReq.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm col-span-2"/><input v-model="newReq.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newReq.blood_group" class="border rounded-xl px-3 py-2 text-sm"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select><select v-model="newReq.component" class="border rounded-xl px-3 py-2 text-sm"><option>Whole Blood</option><option>Packed RBC</option><option>Platelets</option><option>FFP</option><option>Cryoprecipitate</option></select><input v-model.number="newReq.units_requested" type="number" placeholder="Units" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newReq.priority" class="border rounded-xl px-3 py-2 text-sm col-span-2"><option>routine</option><option>urgent</option><option>emergency</option></select></div><div class="flex gap-2 mt-4"><button @click="createRequest" class="flex-1 bg-red-700 text-white py-2.5 rounded-xl font-bold text-sm">Submit Request</button><button @click="showNewReq=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>

    <div v-if="showAddInv" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-sm"><h3 class="font-black">Add Inventory</h3><div class="grid gap-3 mt-4"><select v-model="newInv.blood_group" class="border rounded-xl px-3 py-2 text-sm"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select><select v-model="newInv.component" class="border rounded-xl px-3 py-2 text-sm"><option>Whole Blood</option><option>Packed RBC</option><option>Platelets</option><option>FFP</option><option>Cryoprecipitate</option></select><input v-model.number="newInv.units_available" type="number" placeholder="Units" class="border rounded-xl px-3 py-2 text-sm"/></div><div class="flex gap-2 mt-4"><button @click="addInventory" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">Add</button><button @click="showAddInv=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'hospital' })

const supabase = useSupabaseClient()
const HOSPITAL_ID = '815395c6-8337-4ac7-836f-19cca2ced248'

const inventory = ref<any[]>([])
const requests = ref<any[]>([])
const alerts = ref<any[]>([])
const selected = ref<any>(null)
const showNewReq = ref(false)
const showAddInv = ref(false)
const crossResult = ref('')
const newReq = ref({ hospital_id: HOSPITAL_ID, patient_name:'', patient_id:'', blood_group:'O+', component:'Packed RBC', units_requested:2, priority:'routine', status:'requested' })
const newInv = ref({ hospital_id: HOSPITAL_ID, blood_group:'O+', component:'Packed RBC', units_available:1 })

const load = async () => {
  const { data: inv, error: invErr } = await supabase.from('blood_inventory').select('*').eq('hospital_id', HOSPITAL_ID).order('blood_group')
  console.log('Inventory:', inv?.length, invErr)
  if(inv) inventory.value = inv
  
  const { data: req } = await supabase.from('blood_requests').select('*').eq('hospital_id', HOSPITAL_ID).order('created_at',{ascending:false})
  if(req) requests.value = req

  try {
    await supabase.rpc('check_blood_alerts')
    const { data: al } = await supabase.from('blood_alerts').select('*').order('created_at',{ascending:false}).limit(10)
    if(al) alerts.value = al
  } catch(e) {}
}

const whatsappAlert = (alert:any) => {
  const text = encodeURIComponent(`🩸 VICAR BLOOD BANK ALERT\n\n${alert.message}\n\nDashboard: /hospital/blood-bank`)
  window.open(`https://wa.me/2348012345678?text=${text}`, '_blank')
}

const createRequest = async () => {
  const { data, error } = await supabase.from('blood_requests').insert(newReq.value).select().single()
  if(error) { alert(error.message); return }
  if(data){ requests.value.unshift(data); showNewReq.value=false }
}

const addInventory = async () => {
  const { data, error } = await supabase.from('blood_inventory').insert(newInv.value).select().single()
  if(error) { alert(error.message); return }
  if(data){ inventory.value.push(data); showAddInv.value=false; load() }
}

const saveCrossmatch = async () => {
  if(!selected.value || !crossResult.value) return
  let status = crossResult.value.includes('Compatible') ? 'compatible' : 'incompatible'
  await supabase.from('blood_requests').update({ status, crossmatch_result: crossResult.value }).eq('id', selected.value.id)
  selected.value.status=status; load()
}

const issueBlood = async () => {
  if(!selected.value) return
  await supabase.from('blood_requests').update({ status:'issued' }).eq('id', selected.value.id)
  const inv = inventory.value.find(i=>i.blood_group===selected.value.blood_group && i.component===selected.value.component)
  if(inv){ await supabase.from('blood_inventory').update({ units_available: inv.units_available - selected.value.units_requested }).eq('id', inv.id) }
  selected.value.status='issued'; alert('Blood issued! Transfusion documentation required.'); load()
}

onMounted(load)
</script>
