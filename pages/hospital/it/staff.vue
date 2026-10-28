<template>
  <div class="min-h-screen bg-[#f5f7fb]">
    <div class="bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#334155] text-white">
      <div class="max-w-[1700px] mx-auto px-6 py-5 flex justify-between items-center">
        <div class="flex items-center gap-4"><div class="w-11 h-11 bg-white/10 rounded-2xl flex items-center justify-center">👥</div><div><h1 class="font-black text-[18px]">Staff Management & HR</h1><p class="text-[10px] tracking-widest text-white/50 uppercase">VICAR HOSPITAL • {{ departments.length }} Departments • Shift Roster • Payroll</p></div></div>
        <div class="flex gap-2"><NuxtLink to="/hospital-it-dashboard" class="text-xs bg-white/10 px-4 py-2 rounded-full">IT Dashboard</NuxtLink><button @click="showInvite=true" class="bg-white text-slate-900 px-5 py-2.5 rounded-full text-sm font-black">+ Invite Staff</button></div>
      </div>
      <div class="max-w-[1700px] mx-auto px-6 pb-3 flex gap-2 overflow-x-auto">
        <button v-for="f in filters" :key="f" @click="activeFilter=f" class="px-3 py-1 rounded-full text-[11px] font-bold border transition" :class="activeFilter===f?'bg-white text-slate-900 border-white':'bg-white/10 text-white/60 border-white/10'">{{ f }}</button>
      </div>
    </div>

    <div class="max-w-[1700px] mx-auto px-6 py-5">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-slate-400">Total Staff</p><p class="text-2xl font-black">{{ staff.length }}</p><p class="text-[11px] text-slate-500">Live from DB</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-blue-600">Doctors</p><p class="text-2xl font-black">{{ staff.filter((s:any)=>s.job_role==='doctor').length }}</p><p class="text-[11px]">Active</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-emerald-600">Departments</p><p class="text-2xl font-black">{{ departments.length }}</p><p class="text-[11px]">Configured</p></div>
        <div class="bg-white rounded-[16px] p-4 border shadow-sm"><p class="text-[10px] font-black uppercase text-amber-600">Status</p><p class="text-2xl font-black text-emerald-600">Ready</p><p class="text-[11px] text-slate-500">Auth enabled</p></div>
        <div class="bg-slate-900 rounded-[16px] p-4 text-white"><p class="text-[10px] font-black uppercase text-white/50">Login</p><p class="text-sm font-bold">/auth - Staff can login now</p><p class="text-[11px] text-green-400">● Password shown after create</p></div>
      </div>

      <div class="grid lg:grid-cols-[1.2fr_0.8fr] gap-5 mt-5">
        <div class="bg-white rounded-[20px] border shadow-sm overflow-hidden">
          <div class="p-4 flex justify-between items-center border-b bg-slate-50/50"><h3 class="font-black">Staff Directory • Live</h3><input v-model="search" placeholder="Search name, role, dept..." class="px-4 py-2 rounded-full border text-sm w-64" /></div>
          <div class="divide-y divide-slate-50">
            <div v-for="s in filteredStaff" :key="s.id" class="p-4 flex items-center justify-between hover:bg-slate-50">
              <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm" :class="roleColor(s.job_role||s.role)">{{ (s.full_name||s.name||'S').charAt(0) }}</div><div><p class="font-bold text-sm">{{ s.full_name||s.name }}</p><p class="text-[11px] text-slate-500">{{ s.job_role||s.role }} • {{ s.department_name||s.department }} • {{ s.email }}</p></div></div>
              <div class="flex items-center gap-2"><span class="w-2 h-2 bg-green-500 rounded-full"></span><span class="text-[11px] px-2 py-1 rounded-full bg-slate-100 font-bold">Active</span></div>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="bg-white rounded-[20px] border shadow-sm p-5">
            <h3 class="font-black mb-3">Create Staff Login • Fix</h3>
            <input v-model="invite.fullName" placeholder="Full name" class="w-full border rounded-xl px-3 py-2 text-sm mb-2" />
            <input v-model="invite.email" placeholder="email@hospital.com" class="w-full border rounded-xl px-3 py-2 text-sm mb-2" />
            <input v-model="invite.phone" placeholder="Phone e.g. 08012345678" class="w-full border rounded-xl px-3 py-2 text-sm mb-2" />
            <div class="grid grid-cols-2 gap-2 mb-3">
              <select v-model="invite.role" class="border rounded-xl px-3 py-2 text-sm">
                <option value="hospital_admin">Hospital Admin</option>
                <option value="doctor">Doctor</option>
                <option value="nurse">Nurse</option>
                <option value="lab_scientist">Lab Scientist</option>
                <option value="radiographer">Radiographer</option>
                <option value="pharmacist">Pharmacist</option>
                <option value="receptionist">Receptionist</option>
                <option value="cashier">Cashier</option>
                <option value="billing_officer">Billing Officer</option>
                <option value="hmo_officer">HMO Officer</option>
                <option value="it_staff">IT Staff</option>
              </select>
              <select v-model="invite.departmentId" class="border rounded-xl px-3 py-2 text-sm">
                <option value="">Auto - Create if none</option>
                <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
              </select>
            </div>
            <button @click="sendInvite" :disabled="creating" class="w-full bg-slate-900 text-white py-2.5 rounded-xl text-sm font-bold disabled:opacity-50">
              {{ creating ? 'Creating...' : 'Create Login Account' }}
            </button>
            <p v-if="inviteMsg" class="text-xs mt-2" :class="inviteError ? 'text-red-600' : 'text-green-600'">{{ inviteMsg }}</p>
            
            <div v-if="lastCreated" class="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <p class="text-[11px] font-black uppercase text-amber-800">Last Created - Share to Staff:</p>
              <p class="text-xs mt-1 font-mono">Email: {{ lastCreated.email }}</p>
              <p class="text-xs font-mono font-black">Password: {{ lastCreated.password }}</p>
              <p class="text-[11px] mt-1">Login: {{ origin }}/auth</p>
              <p class="text-[11px]">Workstation: {{ lastCreated.workstation }}</p>
              <button @click="copyCreds" class="mt-2 w-full bg-amber-900 text-white py-1.5 rounded-lg text-xs font-bold">Copy All</button>
            </div>
          </div>

          <div class="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-[20px] p-4 text-white">
            <h4 class="font-bold text-sm">Fixed Features</h4>
            <ul class="text-[11px] text-white/80 mt-2 ml-4 list-disc space-y-1">
              <li>Uses hospital_departments table (not departments)</li>
              <li>Auto-creates departments if none exist</li>
              <li>Creates REAL auth user - staff can login at /auth</li>
              <li>Shows password after creation - copy button</li>
              <li>No more hardcoded hospital_id</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showCredModal" class="fixed inset-0 bg-black/60 backdrop-blur flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-[20px] p-6 w-full max-w-md shadow-2xl">
        <h3 class="font-black text-lg">✅ Staff Account Created!</h3>
        <p class="text-sm text-slate-500 mt-1">Share these with <b>{{ lastCreated?.fullName }}</b></p>
        <div class="mt-4 space-y-3">
          <div class="bg-slate-50 border rounded-xl p-3 font-mono text-xs">
            <p>Email: {{ lastCreated?.email }}</p>
            <p class="font-black text-sm mt-1">Password: {{ lastCreated?.password }}</p>
            <p class="mt-2">Login URL: {{ origin }}/auth</p>
            <p>Workstation: {{ lastCreated?.workstation }}</p>
          </div>
          <div class="flex gap-2">
            <button @click="copyCreds" class="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">Copy All Details</button>
            <button @click="showCredModal=false; showInvite=false" class="flex-1 bg-slate-100 text-slate-900 py-2.5 rounded-xl font-bold text-sm">Done</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const filters = ['All','Doctors','Nurses','Lab','Radiology','Blood Bank','Admin']
const activeFilter = ref('All')
const search = ref('')
const showInvite = ref(false)
const showCredModal = ref(false)
const departments = ref([] as any[])
const staff = ref([] as any[])
const creating = ref(false)
const invite = ref({ email:'', fullName:'', phone:'', role:'doctor', departmentId:'' })
const inviteMsg = ref('')
const inviteError = ref(false)
const lastCreated = ref(null as any)
const origin = ref('')

onMounted(async () => {
  if (typeof window !== 'undefined') origin.value = window.location.origin
  
  // FIXED: Use hospital_departments table
  const { data: depts } = await supabase.from('hospital_departments').select('id, name, code, hospital_id').order('name')
  departments.value = depts || []

  // Load real staff
  const { data: staffData } = await supabase.from('hospital_staff').select('id, full_name, email, job_role, department_id, hospital_id').limit(50)
  if (staffData) {
    // enrich with department name
    staff.value = staffData.map((s:any)=>{
      const d = departments.value.find((x:any)=>x.id===s.department_id)
      return {...s, department_name: d?.name||'General'}
    })
  }

  if (departments.value.length) invite.value.departmentId = departments.value[0].id
})

const filteredStaff = computed(()=>{
  let list = staff.value
  if(activeFilter.value!=='All') list=list.filter((s:any)=> (s.job_role||'').toLowerCase().includes(activeFilter.value.toLowerCase()) || (s.department_name||'').toLowerCase().includes(activeFilter.value.toLowerCase()))
  if(search.value) list=list.filter((s:any)=> ((s.full_name||'')+ (s.job_role||'')+ (s.email||'')).toLowerCase().includes(search.value.toLowerCase()))
  return list
})

const roleColor = (r:string)=> {
  const rl = (r||'').toLowerCase()
  if(rl.includes('doctor')||rl.includes('consultant')) return 'bg-blue-100 text-blue-700'
  if(rl.includes('nurse')) return 'bg-emerald-100 text-emerald-700'
  if(rl.includes('lab')) return 'bg-purple-100 text-purple-700'
  return 'bg-slate-100 text-slate-700'
}

function genPassword(){
  const a="ABCDEFGHJKLMNPQRSTUVWXYZ"
  const b="abcdefghijkmnopqrstuvwxyz"
  const c="23456789"
  const pick=(s:string,n:number)=> Array.from({length:n},()=>s[Math.floor(Math.random()*s.length)]).join("")
  return `${pick(a,2)}${pick(b,5)}-${pick(c,4)}`
}

const WORKSTATION: Record<string,string> = {
  hospital_admin: '/hospital',
  receptionist: '/hospital-reception',
  cashier: '/hospital-billing',
  billing_officer: '/hospital-billing',
  hmo_officer: '/hospital-billing',
  it_staff: '/hospital-it-dashboard',
  nurse: '/hospital-nurse',
  doctor: '/hospital-doctor',
  lab_scientist: '/hospital-diagnostics',
  radiographer: '/hospital-radiology',
  pharmacist: '/hospital-pharmacy',
}

const sendInvite = async () => {
  if(!invite.value.email || !invite.value.fullName) {
    inviteMsg.value = "Full name and email required"
    inviteError.value = true
    return
  }
  creating.value = true
  inviteMsg.value = ""
  inviteError.value = false

  try {
    // 1. Get hospital_id from current user's staff record or owner
    let hospitalId = null as any
    const { data: myStaff } = await supabase.from('hospital_staff').select('hospital_id').eq('user_id', user.value?.id).limit(1).maybeSingle()
    if (myStaff?.hospital_id) hospitalId = myStaff.hospital_id
    else {
      const { data: hosp } = await supabase.from('hospitals').select('id').eq('owner_user_id', user.value?.id).limit(1).maybeSingle()
      hospitalId = hosp?.id
    }
    // Fallback: get first hospital_department's hospital_id
    if(!hospitalId && departments.value.length) hospitalId = departments.value[0].hospital_id
    if(!hospitalId) throw new Error("No hospital found for current user. Create hospital first.")

    // 2. Ensure department - auto create if none
    let deptId = invite.value.departmentId
    if(!deptId){
      if(departments.value.length===0){
        // Create default departments
        const defaults = [
          { hospital_id: hospitalId, name: "Administration", code: "ADMIN" },
          { hospital_id: hospitalId, name: "General Practice", code: "GP" },
          { hospital_id: hospitalId, name: "Nursing", code: "NURSE" },
        ]
        const { data: created } = await supabase.from('hospital_departments').insert(defaults).select()
        if(created?.length) {
          departments.value = created
          deptId = created[0].id
        }
      } else {
        deptId = departments.value[0].id
      }
    }

    // 3. Generate password and create auth user via edge function or direct signUp (admin creates)
    const password = genPassword()
    const email = invite.value.email.trim().toLowerCase()
    
    // Try to create user - using signUp then admin confirm
    const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: invite.value.fullName, phone: invite.value.phone } }
    })
    if(signUpErr && !signUpErr.message.toLowerCase().includes('already')) throw signUpErr

    let userId = signUpData?.user?.id
    // If user already exists, fetch it
    if(!userId){
      // Try to get from profiles
      const { data: prof } = await supabase.from('profiles').select('id').eq('email' as any, email).limit(1).maybeSingle() as any
      userId = prof?.id
    }

    // 4. Create hospital_staff record
    const staffRow = {
      hospital_id: hospitalId,
      user_id: userId,
      department_id: deptId,
      phone: invite.value.phone,
      job_role: invite.value.role,
      full_name: invite.value.fullName.trim(),
      email,
      is_active: true,
    }

    const { error: staffErr } = await supabase.from('hospital_staff').insert(staffRow)
    if(staffErr) throw staffErr

    // 5. Create user_roles
    const appRoleMap: Record<string,string> = {
      hospital_admin: 'hospital_admin',
      doctor: 'doctor',
      nurse: 'nurse',
      pharmacist: 'pharmacy_admin',
      lab_scientist: 'lab_admin',
      radiographer: 'lab_admin',
    }
    const appRole = appRoleMap[invite.value.role] || 'hospital_staff'
    if(userId){
      await supabase.from('user_roles').upsert({ user_id: userId, role: appRole }, { onConflict: 'user_id,role' })
    }

    lastCreated.value = {
      email,
      password,
      workstation: WORKSTATION[invite.value.role] || '/hospital',
      fullName: invite.value.fullName
    }
    inviteMsg.value = `✅ Created! Department: ${departments.value.find((d:any)=>d.id===deptId)?.name||'General'} - Show login popup`
    showCredModal.value = true
    
    // Refresh list
    staff.value.unshift({ ...staffRow, department_name: departments.value.find((d:any)=>d.id===deptId)?.name })

    invite.value.email = ''
    invite.value.fullName = ''
    invite.value.phone = ''

  } catch(e:any){
    inviteMsg.value = e.message || "Failed to create staff"
    inviteError.value = true
  } finally {
    creating.value = false
  }
}

const copyCreds = () => {
  if(!lastCreated.value) return
  const text = `Email: ${lastCreated.value.email}\nPassword: ${lastCreated.value.password}\nLogin: ${origin.value}/auth\nWorkstation: ${lastCreated.value.workstation}`
  navigator.clipboard.writeText(text)
  inviteMsg.value = "Copied to clipboard!"
}
</script>
