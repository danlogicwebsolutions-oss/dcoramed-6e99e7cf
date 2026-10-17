<template>
  <div class="min-h-screen bg-[#f6f8fb] p-6">
    <div class="max-w-[1200px] mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-black">Devices Management</h1>
        <NuxtLink to="/hospital-it-dashboard" class="text-sm bg-slate-900 text-white px-4 py-2 rounded-full">← Back to Dashboard</NuxtLink>
      </div>
      <div class="bg-white rounded-2xl p-6 border">
        <div class="grid md:grid-cols-4 gap-3 mb-6">
          <input v-model="form.name" placeholder="Device Name" class="border rounded-xl px-3 py-2 text-sm"/>
          <input v-model="form.type" placeholder="Type (MRI, X-Ray...)" class="border rounded-xl px-3 py-2 text-sm"/>
          <input v-model="form.location" placeholder="Location" class="border rounded-xl px-3 py-2 text-sm"/>
          <input v-model="form.ip_address" placeholder="IP Address" class="border rounded-xl px-3 py-2 text-sm"/>
        </div>
        <button @click="addDevice" class="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-bold">Add Device</button>
      </div>
      <div class="bg-white rounded-2xl p-6 border mt-6">
        <div v-for="d in devices" :key="d.id" class="flex justify-between p-3 border-b"><span class="font-bold">{{ d.name }} — {{ d.type }}</span><span :class="d.status==='online'?'text-green-600':'text-red-500'">{{ d.status }}</span></div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const devices = ref<any[]>([])
const form = ref({ name:'', type:'', location:'', ip_address:'' })
const load = async () => { const { data } = await supabase.from('hospital_devices').select('*'); if(data) devices.value=data }
const addDevice = async () => { await supabase.from('hospital_devices').insert({ ...form.value, hospital_id:'bdc79f62' }); form.value={name:'',type:'',location:'',ip_address:''}; load() }
onMounted(load)
</script>
