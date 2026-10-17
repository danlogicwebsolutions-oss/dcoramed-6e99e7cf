<template>
  <div class="min-h-screen bg-[#fdf2f8]">
    <div class="bg-gradient-to-r from-[#831843] via-[#be185d] to-[#ec4899] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center">👩‍⚕️</div><div><h1 class="font-black text-[18px]">Nurse Portal • Ward Management</h1><p class="text-[10px] tracking-widest text-white/60 uppercase">VICAR HOSPITAL • Vitals • I/O Chart • Medication • Handover • Early Warning Score</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital/wards" class="text-xs bg-white/10 px-4 py-2 rounded-full">Wards</NuxtLink><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT</NuxtLink></div>
      </div>
    </div>
    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-slate-400">Tasks</p><p class="text-2xl font-black">{{ tasks.length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-red-600">Medication Due</p><p class="text-2xl font-black text-red-600">{{ tasks.filter(t=>t.task_type==='Medication').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-blue-600">Vitals Due</p><p class="text-2xl font-black">{{ tasks.filter(t=>t.task_type==='Vitals').length }}</p></div>
        <div class="bg-white rounded-[16px] p-4 border"><p class="text-[10px] uppercase text-purple-600">Wards Covered</p><p class="text-2xl font-black">7</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] uppercase text-white/50">Handover</p><p class="text-sm font-bold">Shift: Morning</p></div>
      </div>
      <div class="bg-white rounded-[20px] border overflow-hidden mt-5"><div class="p-4 border-b bg-slate-50/50 flex justify-between"><h3 class="font-black">Nursing Tasks • Linked to Wards, EMR, Pharmacy, Billing</h3><button @click="showNew=true" class="text-xs bg-pink-600 text-white px-4 py-2 rounded-full">+ New Task</button></div><div class="overflow-x-auto"><table class="w-full text-sm"><thead class="text-[10px] uppercase text-slate-400 border-b"><tr><th class="text-left p-3">Patient</th><th class="text-left">Ward/Bed</th><th class="text-left">Task</th><th class="text-left">Nurse</th><th class="text-left">Status</th></tr></thead><tbody><tr v-for="t in tasks" :key="t.id" class="border-b border-slate-50"><td class="p-3"><p class="font-bold">{{ t.patient_name }}</p><p class="text-[11px] text-slate-500">{{ t.patient_id }}</p></td><td class="p-3 text-xs">{{ t.ward_name }} • {{ t.bed_no }}</td><td class="p-3 text-xs">{{ t.task_type }}</td><td class="p-3 text-xs">{{ t.nurse_name }}</td><td class="p-3"><span class="text-[10px] px-2 py-1 rounded-full font-black uppercase" :class="t.status==='completed'?'bg-green-100 text-green-700':'bg-amber-100 text-amber-700'">{{ t.status }}</span></td></tr></tbody></table></div></div>
    </div>
    <div v-if="showNew" class="fixed inset-0 bg-black/50 backdrop-blur flex items-center justify-center p-4 z-50"><div class="bg-white rounded-[20px] p-6 w-full max-w-sm"><h3 class="font-black">New Nurse Task</h3><div class="grid gap-3 mt-4"><input v-model="newTask.nurse_name" placeholder="Nurse Name" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newTask.patient_name" placeholder="Patient" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newTask.patient_id" placeholder="Patient ID" class="border rounded-xl px-3 py-2 text-sm"/><input v-model="newTask.ward_name" placeholder="Ward" class="border rounded-xl px-3 py-2 text-sm"/><select v-model="newTask.task_type" class="border rounded-xl px-3 py-2 text-sm"><option>Vitals</option><option>Medication</option><option>I/O Chart</option><option>Wound Dressing</option><option>Handover</option><option>Discharge</option></select></div><div class="flex gap-2 mt-4"><button @click="createTask" class="flex-1 bg-pink-600 text-white py-2.5 rounded-xl font-bold text-sm">Add</button><button @click="showNew=false" class="px-5 border rounded-xl text-sm">Cancel</button></div></div></div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const tasks = ref<any[]>([])
const showNew = ref(false)
const newTask = ref({ nurse_name:'Nurse Ada', patient_name:'', patient_id:'', ward_name:'Male General', bed_no:'A-12', task_type:'Vitals', status:'pending' })
const load = async () => { const { data } = await supabase.from('nurse_tasks').select('*').order('created_at',{ascending:false}); if(data) tasks.value=data }
const createTask = async () => { const { data } = await supabase.from('nurse_tasks').insert(newTask.value).select().single(); if(data){ tasks.value.unshift(data); showNew.value=false } }
onMounted(load)
</script>
