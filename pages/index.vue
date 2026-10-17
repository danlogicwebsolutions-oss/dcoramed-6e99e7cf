<template>
  <div class="min-h-screen bg-[#f8fafc]">
    <div class="bg-[#020617] text-white sticky top-0 z-50">
      <div class="max-w-[1800px] mx-auto px-8 py-4 flex justify-between items-center">
        <div class="flex items-center gap-3"><div class="w-10 h-10 bg-white rounded-[12px] flex items-center justify-center text-slate-900 font-black">D</div><span class="font-black text-[18px] tracking-tight">DCORAMED</span><span class="text-[10px] tracking-[0.2em] text-white/40 uppercase ml-3 hidden md:inline">26 Modules • Enterprise Hospital OS • Nigeria</span></div>
        <div class="flex gap-2"><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white text-black px-5 py-2.5 rounded-full font-bold">Open Command Center →</NuxtLink></div>
      </div>
    </div>

    <div class="bg-gradient-to-br from-[#020617] via-[#0f172a] to-[#1e1b4b] text-white relative overflow-hidden">
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)]"></div>
      <div class="max-w-[1800px] mx-auto px-8 py-20 relative">
        <div class="max-w-[900px]">
          <p class="text-[11px] tracking-[0.3em] text-indigo-300 uppercase font-black">Built in Nigeria • For Africa • Mayo Clinic Grade</p>
          <h1 class="font-black text-[42px] md:text-[56px] leading-[0.95] tracking-tight mt-4">The Hospital OS<br/>That Runs <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300">26 Departments</span><br/>From One Screen.</h1>
          <p class="text-[15px] text-white/60 mt-6 leading-relaxed max-w-[600px]">EMR FHIR • LIMS • PACS • ISBT Blood • Pharmacy POS + Wholesale • Wards ADT 87 beds • ICU/HDU/NICU • OT WHO • Telemedicine • CSSD • Kitchen Diet • Laundry Linen • Biomedical • Payroll PAYE • Analytics BI • FHIR R4 • HL7 • ASTM • DICOM</p>
          <div class="flex gap-3 mt-8 flex-wrap">
            <NuxtLink to="/hospital-it-dashboard" class="bg-white text-black px-8 py-4 rounded-full font-black text-[13px]">Launch 26-Module Command →</NuxtLink>
            <NuxtLink to="/hospital/emr" class="bg-white/10 backdrop-blur border border-white/10 px-8 py-4 rounded-full font-bold text-[13px]">View EMR Demo</NuxtLink>
          </div>
          <div class="flex gap-8 mt-10 text-[11px] flex-wrap">
            <div><p class="text-[24px] font-black text-white">26</p><p class="text-white/40 uppercase tracking-widest">Modules</p></div>
            <div><p class="text-[24px] font-black text-white">2.11s</p><p class="text-white/40 uppercase tracking-widest">Build</p></div>
            <div><p class="text-[24px] font-black text-white">100%</p><p class="text-white/40 uppercase tracking-widest">Success</p></div>
            <div><p class="text-[24px] font-black text-emerald-400">Live</p><p class="text-white/40 uppercase tracking-widest">Supabase</p></div>
          </div>
        </div>
      </div>
    </div>

    <div class="max-w-[1800px] mx-auto px-8 py-12">
      <div class="flex justify-between items-end mb-8 flex-wrap gap-4">
        <div><h2 class="font-black text-[24px] md:text-[28px] tracking-tight">26 Premium Modules • All Glassmorphism • ADD ONLY</h2><p class="text-[13px] text-slate-500 mt-2">Bigger than LUTH (6) • National Hospital Abuja (8) • Built in 1 hour • 10 Consecutive Success Builds</p></div>
        <span class="text-[11px] bg-[#020617] text-white px-4 py-2 rounded-full font-bold">DCORAMED v26.0 Ultimate</span>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <NuxtLink to="/hospital/emr" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.06)] hover:shadow-[0_16px_48px_rgba(0,0,0,0.12)] hover:-translate-y-1 transition-all"><p class="text-[20px]">📋</p><p class="font-black text-[13px] mt-2">EMR</p><p class="text-[10px] text-slate-500 mt-1">FHIR R4 • ADT</p></NuxtLink>
        <NuxtLink to="/hospital/lab" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🧬</p><p class="font-black text-[13px] mt-2">Lab LIMS</p><p class="text-[10px] text-slate-500 mt-1">8 Depts QC TAT</p></NuxtLink>
        <NuxtLink to="/hospital/radiology" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🩻</p><p class="font-black text-[13px] mt-2">Radiology PACS</p><p class="text-[10px] text-slate-500 mt-1">DICOM</p></NuxtLink>
        <NuxtLink to="/hospital/blood-bank" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🩸</p><p class="font-black text-[13px] mt-2">Blood Bank</p><p class="text-[10px] text-slate-500 mt-1">ISBT 128 AABB</p></NuxtLink>
        <NuxtLink to="/hospital/pharmacy" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">💊</p><p class="font-black text-[13px] mt-2">Pharmacy</p><p class="text-[10px] text-slate-500 mt-1">Formulary NDLEA</p></NuxtLink>
        <NuxtLink to="/pos" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🏪</p><p class="font-black text-[13px] mt-2">POS Retail</p><p class="text-[10px] text-slate-500 mt-1">Cart Receipt Cash</p></NuxtLink>
        <NuxtLink to="/wholesale" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🏭</p><p class="font-black text-[13px] mt-2">Wholesale</p><p class="text-[10px] text-slate-500 mt-1">Emzor Fidson GRN</p></NuxtLink>
        <NuxtLink to="/hospital/billing" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">💳</p><p class="font-black text-[13px] mt-2">Billing RCM</p><p class="text-[10px] text-slate-500 mt-1">HMO NHIS</p></NuxtLink>
        <NuxtLink to="/hospital/wards" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🛏️</p><p class="font-black text-[13px] mt-2">Wards ADT</p><p class="text-[10px] text-slate-500 mt-1">87 Beds 7 Wards</p></NuxtLink>
        <NuxtLink to="/icu" class="bg-gradient-to-br from-sky-500/10 to-blue-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-sky-200 shadow"><p class="text-[20px]">🏥</p><p class="font-black text-[13px] mt-2">ICU/HDU/NICU</p><p class="text-[10px] text-slate-500 mt-1">ICU-01 Ventilator</p></NuxtLink>
        <NuxtLink to="/hospital/surgical" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🔪</p><p class="font-black text-[13px] mt-2">Surgical OT</p><p class="text-[10px] text-slate-500 mt-1">WHO Safe Surgery</p></NuxtLink>
        <NuxtLink to="/hospital/inventory" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">📦</p><p class="font-black text-[13px] mt-2">Inventory</p><p class="text-[10px] text-slate-500 mt-1">Assets Reagents</p></NuxtLink>
        <NuxtLink to="/hospital/equipment" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🔬</p><p class="font-black text-[13px] mt-2">Equipment ASTM</p><p class="text-[10px] text-slate-500 mt-1">HL7 Sysmex</p></NuxtLink>
        <NuxtLink to="/telemedicine" class="bg-gradient-to-br from-purple-500/10 to-indigo-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-purple-200 shadow"><p class="text-[20px]">🩺</p><p class="font-black text-[13px] mt-2">Telemedicine</p><p class="text-[10px] text-slate-500 mt-1">Video Audio e-Rx</p></NuxtLink>
        <NuxtLink to="/cssd" class="bg-gradient-to-br from-emerald-500/10 to-green-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-emerald-200 shadow"><p class="text-[20px]">🧼</p><p class="font-black text-[13px] mt-2">CSSD Sterile</p><p class="text-[10px] text-slate-500 mt-1">Autoclave Track</p></NuxtLink>
        <NuxtLink to="/kitchen" class="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-yellow-200 shadow"><p class="text-[20px]">🍱</p><p class="font-black text-[13px] mt-2">Kitchen Diet</p><p class="text-[10px] text-slate-500 mt-1">Diabetic Renal</p></NuxtLink>
        <NuxtLink to="/laundry" class="bg-gradient-to-br from-sky-500/10 to-cyan-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-sky-200 shadow"><p class="text-[20px]">👕</p><p class="font-black text-[13px] mt-2">Laundry Linen</p><p class="text-[10px] text-slate-500 mt-1">Sheets Scrubs</p></NuxtLink>
        <NuxtLink to="/biomedical" class="bg-gradient-to-br from-violet-500/10 to-purple-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-violet-200 shadow"><p class="text-[20px]">🔧</p><p class="font-black text-[13px] mt-2">Biomedical</p><p class="text-[10px] text-slate-500 mt-1">PM Uptime</p></NuxtLink>
        <NuxtLink to="/doctor" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">👨‍⚕️</p><p class="font-black text-[13px] mt-2">Doctor Portal</p><p class="text-[10px] text-slate-500 mt-1">Worklist e-Sign</p></NuxtLink>
        <NuxtLink to="/nurse" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">👩‍⚕️</p><p class="font-black text-[13px] mt-2">Nurse Portal</p><p class="text-[10px] text-slate-500 mt-1">Vitals EWS</p></NuxtLink>
        <NuxtLink to="/patient" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🧑</p><p class="font-black text-[13px] mt-2">Patient Portal</p><p class="text-[10px] text-slate-500 mt-1">FHIR Bills</p></NuxtLink>
        <NuxtLink to="/ambulance" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">🚑</p><p class="font-black text-[13px] mt-2">Ambulance GPS</p><p class="text-[10px] text-slate-500 mt-1">AMB-01 ETA</p></NuxtLink>
        <NuxtLink to="/payroll" class="bg-gradient-to-br from-indigo-500/10 to-violet-500/10 backdrop-blur-xl rounded-[22px] p-5 border border-indigo-200 shadow"><p class="text-[20px]">💰</p><p class="font-black text-[13px] mt-2">Payroll HR</p><p class="text-[10px] text-slate-500 mt-1">PAYE Pension</p></NuxtLink>
        <NuxtLink to="/hospital/analytics" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">📊</p><p class="font-black text-[13px] mt-2">Analytics BI</p><p class="text-[10px] text-slate-500 mt-1">KPI Revenue</p></NuxtLink>
        <NuxtLink to="/hospital/it/staff" class="bg-white/70 backdrop-blur-xl rounded-[22px] p-5 border border-white shadow"><p class="text-[20px]">👥</p><p class="font-black text-[13px] mt-2">Staff HR</p><p class="text-[10px] text-slate-500 mt-1">MDCN NMCN</p></NuxtLink>
        <NuxtLink to="/hospital-it-dashboard" class="bg-gradient-to-br from-[#020617] to-[#1e1b4b] rounded-[22px] p-5 text-white shadow-[0_20px_60px_rgba(2,6,23,0.3)]"><p class="text-[20px]">🎛️</p><p class="font-black text-[13px] mt-2">IT Command 26</p><p class="text-[10px] text-white/60 mt-1">Ultimate Premium</p></NuxtLink>
      </div>

      <div class="mt-12 bg-white/60 backdrop-blur-2xl rounded-[32px] border border-white shadow-[0_20px_80px_rgba(0,0,0,0.08)] p-8">
        <h3 class="font-black text-[18px]">Why DCORAMED? Everything in ONE Product</h3>
        <div class="grid md:grid-cols-3 gap-6 mt-6">
          <div class="bg-[#f8fafc] rounded-[20px] p-5"><p class="font-black text-[13px]">🏥 For Hospital Owners</p><p class="text-[12px] text-slate-600 mt-2">One subscription. 26 departments. No more 10 different software. Billing + POS + Wholesale + Payroll auto-sync.</p></div>
          <div class="bg-[#f8fafc] rounded-[20px] p-5"><p class="font-black text-[13px]">👨‍⚕️ For Doctors & Nurses</p><p class="text-[12px] text-slate-600 mt-2">Doctor worklist + Nurse vitals + EMR + Lab + PACS + Blood + ICU + Telemedicine — one login.</p></div>
          <div class="bg-[#f8fafc] rounded-[20px] p-5"><p class="font-black text-[13px]">💰 For DanLogic</p><p class="text-[12px] text-slate-600 mt-2">Sell DCORAMED to 10 hospitals × ₦5M/year = ₦50M ARR. Vicar is Client #1. White-label ready. Everything in dcoramed.</p></div>
        </div>
      </div>
    </div>

    <div class="bg-[#020617] text-white py-8 text-center text-[11px] tracking-[0.2em] text-white/40 uppercase">DCORAMED • 26 Modules • Built by DanLogic Web Solutions • Everything in DCORAMED • 2026</div>
  </div>
</template>
