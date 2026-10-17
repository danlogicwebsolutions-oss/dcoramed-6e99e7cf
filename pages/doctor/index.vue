<template>
  <div class="min-h-screen bg-[#eff6ff]">
    <div class="bg-gradient-to-r from-[#1e3a8a] to-[#3b82f6] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">👨‍⚕️</div><div><h1 class="font-black text-[18px]">Doctor Portal • Clinical Worklist</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • My Patients • Lab • Radiology • Tasks • e-Prescribe • e-Signature</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital/emr" class="text-xs bg-white/10 px-4 py-2 rounded-full">EMR</NuxtLink><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink></div>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">My Tasks</p><p class="text-2xl font-black">{{ tasks.length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-red-600">STAT</p><p class="text-2xl font-black text-red-600">{{ tasks.filter(t=>t.priority==='stat').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600">Lab to Review</p><p class="text-2xl font-black">{{ tasks.filter(t=>t.task_type==='Review Lab').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-purple-600">Radiology</p><p class="text-2xl font-black">{{ tasks.filter(t=>t.task_type==='Review Radiology').length }}</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">On Call</p><p class="text-sm font-bold">Dr Okafor • Ward Rounds</p></div>
      </div>
      <div class="grid lg:grid-cols-3 gap-5 mt-5">
        <div class="lg:col-span-2 bg-white rounded-[20px] border overflow-hidden"><div class="p-4 border-b bg-slate-50/50 flex justify-between"><h3 class="font-black">Clinical Worklist • From EMR, Lab, Radiology, Wards</h3><button @click="showNew=true" class="text-xs bg-blue-600 text-white px-4 py-2 rounded-full">+ New Task</button></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Patient</th><th class="text-left">Task</th><th class="text-left">Priority</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="t in tasks" :key="t.id" class="border-b border-slate-50 hover:bg-slate-50"><td class="p-3"><p class="font-bold">{{ t.patient_name }}</p><p class="text-[11px] text-slate-500">{{ t.patient_id }} • Dr {{ t.doctor_name }}</p></td><td class="p-3 text-xs">{{ t.task_type }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="t.priority==='stat'?'bg-red-600 text-white':t.priority==='urgent'?'bg-amber-100 text-amber-700':'bg-slate-100'">{{ t.priority }}</span></td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="t.status==='completed'?'bg-green-100 text-green-700':'bg-blue-100 text-blue-700'">{{ t.status }}</span></td></tr></tbody></table></div></div>
        <div class="space-y-4"><div class="bg-white rounded-[20px] border p-5"><h3 class="font-black mb-3">Quick Actions</h3><div class="grid grid-cols-2 gap-2"><NuxtLink to="/hospital/emr" class="p-3 rounded-xl bg-indigo-50 border text-center"><p class="font-bold text-xs">📋 EMR</p></NuxtLink><NuxtLink to="/hospital/lab" class="p-3 rounded-xl bg-purple-50 border text-center"><p class="font-bold text-xs">🧬 Lab Results</p></NuxtLink><NuxtLink to="/hospital/radiology" class="p-3 rounded-xl bg-blue-50 border text-center"><p class="font-bold text-xs">🩻 Images</p></NuxtLink><NuxtLink to="/hospital/pharmacy" class="p-3 rounded-xl bg-emerald-50 border text-center"><p class="font-bold text-xs">💊 e-Rx</p></NuxtLink></div></div><div class="bg-gradient-to-br from-blue-700 to-indigo-800 rounded-[20px] p-4 text-white"><h4 class="font-bold text-sm">Doctor Features</h4><ul class="text-[11px] text-white/70 mt-2 ml-4 list-disc"><li>Worklist • Handover • Ward rounds • e-Signature</li><li>Lab & Radiology review • Critical alert • e-Prescribe</li><li>Linked to all modules • Audit trail</li></ul></div></div>
      </div>
    </div>
    <div v-if="showNew" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-sm"><h3 class="font-black">New Doctor Task</h3><div class="grid gap-3 mt-4"><input v-model="newTask.doctor_name" placeholder="Doctor" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newTask.patient_name" placeholder="Patient Name" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newTask.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newTask.task_type" class="border rounded-xl px-3 py-2 text-sm"><option>Review Lab</option><option>Review Radiology</option><option>Consult</option><option>Surgery</option><option>Prescription</option><option>Discharge</option></select><select v-model="newTask.priority" class="border rounded-xl px-3 py-2 text-sm"><option>routine</option><option>urgent</option><option>stat</option></select></div><div class="flex gap-2 mt-4"><button @click="createTask" class="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm">Create</button><button @click="showNew=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const tasks = ref<any[]>([])
const showNew = ref(false)
const newTask = ref({ doctor_name:'Okafor', patient_name:'', patient_id:'', task_type:'Review Lab', priority:'routine', status:'pending' })
const load = async () => { const { data } = await supabase.from('doctor_tasks').select('*').order('created_at',{ascending:false}); if(data) tasks.value=data }
const createTask = async () => { const { data } = await supabase.from('doctor_tasks').insert(newTask.value).select().single(); if(data){ tasks.value.unshift(data); showNew.value=false } }
onMounted(load)
</script>
