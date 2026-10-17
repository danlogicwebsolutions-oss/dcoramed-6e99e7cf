<template>
  <div class="min-h-screen bg-[#f0f9ff]">
    <div class="bg-gradient-to-br from-[#0c4a6e] via-[#0369a1] to-[#0ea5e9] text-white relative overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.15),transparent_50%)]"></div>
      <div class="max-w-[1800px] mx-auto px-8 py-7 flex justify-between items-center relative">
        <div class="flex items-center gap-5"><div class="w-14 h-14 bg-white/15 backdrop-blur-xl rounded-[18px] flex items-center justify-center text-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]">🏥</div><div><h1 class="font-black text-[22px] tracking-tight">ICU / HDU / NICU • Critical Care</h1><p class="text-[11px] tracking-[0.2em] text-white/60 uppercase">VICAR HOSPITAL • Ventilators • Monitors • Early Warning • APACHE II</p></div></div>
        <NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 backdrop-blur px-4 py-3 rounded-full border border-white/10">IT Command</NuxtLink>
      </div>
    </div>
    <div class="max-w-[1800px] mx-auto px-8 py-7">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase tracking-widest text-slate-400">ICU Beds</p><p class="text-[28px] font-black mt-1">{{ beds.filter(b=>b.ward_type==='ICU').length }}</p><p class="text-[11px] text-sky-600 mt-1">{{ beds.filter(b=>b.ward_type==='ICU' && b.status==='occupied').length }} occupied</p></div>
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase tracking-widest text-slate-400">HDU</p><p class="text-[28px] font-black mt-1">{{ beds.filter(b=>b.ward_type==='HDU').length }}</p></div>
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase tracking-widest text-slate-400">NICU</p><p class="text-[28px] font-black mt-1">{{ beds.filter(b=>b.ward_type==='NICU').length }}</p></div>
        <div class="bg-white/70 backdrop-blur-xl rounded-[20px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)]"><p class="text-[10px] uppercase tracking-widest text-red-500">Ventilators</p><p class="text-[28px] font-black mt-1">{{ beds.filter(b=>b.ventilator).length }}</p><p class="text-[11px] text-red-600">In use {{ beds.filter(b=>b.ventilator && b.status==='occupied').length }}</p></div>
        <div class="bg-gradient-to-br from-[#0c4a6e] to-[#0284c7] rounded-[20px] p-5 text-white shadow-[0_20px_60px_rgba(2,132,199,0.3)]"><p class="text-[10px] uppercase tracking-widest text-white/50">Occupancy</p><p class="text-[28px] font-black mt-1">{{ Math.round((beds.filter(b=>b.status==='occupied').length / (beds.length||1))*100) }}%</p></div>
      </div>
      <div class="grid grid-cols-12 gap-5 mt-6">
        <div v-for="b in beds" :key="b.id" class="col-span-12 md:col-span-4 lg:col-span-3 bg-white/70 backdrop-blur-xl rounded-[24px] border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] p-5 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br" :class="b.status==='occupied'?'from-red-500/10 to-transparent':b.status==='available'?'from-emerald-500/10 to-transparent':'from-slate-500/10 to-transparent'" style="border-radius:0 0 0 100%"></div>
          <div class="flex justify-between items-start relative"><div><p class="font-black text-[16px]">{{ b.bed_no }}</p><p class="text-[10px] uppercase tracking-widest mt-1" :class="b.ward_type==='ICU'?'text-sky-600':b.ward_type==='HDU'?'text-amber-600':'text-pink-600'">{{ b.ward_type }} • {{ b.monitor_id || 'MON-01' }}</p></div><span class="text-[10px] px-3 py-1.5 rounded-full font-black uppercase" :class="b.status==='occupied'?'bg-red-500 text-white':b.status==='available'?'bg-emerald-500 text-white':'bg-slate-200'">{{ b.status }}</span></div>
          <div class="mt-4"><p class="text-[13px] font-bold">{{ b.patient_name || 'Available' }}</p><p class="text-[11px] text-slate-500">{{ b.patient_id || '—' }} • Ventilator {{ b.ventilator ? 'Yes' : 'No' }}</p></div>
          <div class="mt-4 grid grid-cols-3 gap-2 text-center"><div class="bg-slate-50 rounded-[12px] p-2"><p class="text-[10px] text-slate-400">HR</p><p class="font-bold text-xs">88</p></div><div class="bg-slate-50 rounded-[12px] p-2"><p class="text-[10px] text-slate-400">SpO2</p><p class="font-bold text-xs">97%</p></div><div class="bg-slate-50 rounded-[12px] p-2"><p class="text-[10px] text-slate-400">BP</p><p class="font-bold text-xs">120/80</p></div></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
const supabase = useSupabaseClient()
const beds = ref<any[]>([])
const load = async () => { const { data } = await supabase.from('icu_beds').select('*').order('bed_no'); if(data) beds.value=data }
onMounted(load)
</script>
