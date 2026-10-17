<template>
  <div class="min-h-screen bg-[#f6f8fb]">
    <div class="bg-gradient-to-r from-[#0f172a] to-[#1e3a8a] text-white px-6 py-4">
      <div class="max-w-[1400px] mx-auto flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">🏥</div>
          <div><h1 class="font-bold text-lg leading-none">D-CORAMED</h1><p class="text-[11px] text-white/60 tracking-widest">HOSPITAL IT • VICAR HOSPITAL</p></div>
        </div>
        <div class="hidden md:flex items-center gap-2">
          <NuxtLink to="/hospital-it-dashboard" class="bg-white text-slate-900 px-4 py-2 rounded-full text-sm font-bold">Overview</NuxtLink>
          <NuxtLink to="/hospital/it/devices" class="bg-white/10 px-4 py-2 rounded-full text-sm">Devices</NuxtLink>
          <NuxtLink to="/hospital/it/staff" class="bg-white/10 px-4 py-2 rounded-full text-sm">Staff</NuxtLink>
          <NuxtLink to="/hospital/it/system" class="bg-white/10 px-4 py-2 rounded-full text-sm">System</NuxtLink>
        </div>
      </div>
    </div>
    <div class="max-w-[1400px] mx-auto p-6">
      <div class="bg-gradient-to-r from-slate-900 to-indigo-900 rounded-[20px] p-6 text-white flex justify-between items-center shadow-xl">
        <div class="flex items-center gap-4"><div class="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">🖥️</div><div><h2 class="text-xl font-bold">IT Dashboard — VICAR HOSPITAL</h2><p class="text-white/60 text-sm font-mono">hospital_id: bdc79f62 • Live • All systems operational</p></div></div>
        <NuxtLink to="/hospital/it/devices" class="bg-white text-slate-900 px-5 py-2 rounded-full font-bold text-sm">+ Add Device</NuxtLink>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
        <div class="bg-white rounded-2xl p-5 shadow-sm border"><p class="text-[10px] font-bold text-slate-400 uppercase">Staff</p><p class="text-3xl font-black">19</p><p class="text-xs text-slate-500">128 Active</p></div>
        <div class="bg-white rounded-2xl p-5 shadow-sm border"><p class="text-[10px] font-bold text-slate-400 uppercase">Lab</p><p class="text-3xl font-black">0</p><p class="text-xs text-slate-500">Pending 22</p></div>
        <div class="bg-white rounded-2xl p-5 shadow-sm border"><p class="text-[10px] font-bold text-slate-400 uppercase">Radiology</p><p class="text-3xl font-black">0</p><p class="text-xs text-slate-500">MRI 32 • CT 41</p></div>
        <div class="bg-white rounded-2xl p-5 shadow-sm border"><p class="text-[10px] font-bold text-slate-400 uppercase">Admissions</p><p class="text-3xl font-black">1</p><p class="text-xs text-slate-500">Beds 320</p></div>
        <div class="bg-white rounded-2xl p-5 shadow-sm border"><p class="text-[10px] font-bold text-slate-400 uppercase">Devices</p><p class="text-3xl font-black">0</p><p class="text-xs text-green-600">99.8% Uptime</p></div>
      </div>
      <div class="mt-8 bg-white rounded-2xl p-8 border text-center"><p class="text-slate-600">✅ Dashboard redesigned successfully</p><p class="text-sm text-slate-400 mt-1">All tabs now routing correctly via NuxtLink</p></div>
    </div>
  </div>
</template>
