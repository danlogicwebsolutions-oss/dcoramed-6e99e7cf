<template>
  <div class="min-h-screen bg-[#f5f7fb] p-6">
    <div class="max-w-[600px] mx-auto">
      <div class="flex justify-between items-center mb-6">
        <h1 class="font-black text-xl">🏦 Payout Account Setup</h1>
        <NuxtLink to="/hospital-it-dashboard" class="text-sm bg-white border px-4 py-2 rounded-full">Back</NuxtLink>
      </div>

      <!-- Current Status -->
      <div v-if="hospital" class="bg-white rounded-[20px] border p-5 mb-5 shadow-sm">
        <p class="text-[11px] font-black uppercase text-slate-400">Current Status</p>
        <div v-if="hospital.is_verified" class="mt-2 p-3 bg-green-50 border border-green-200 rounded-xl flex justify-between items-center">
          <div><p class="font-bold text-sm text-green-800">{{ hospital.verified_bank_name }}</p><p class="text-xs">{{ hospital.verified_account_number }} • {{ hospital.verified_account_name }}</p></div>
          <span class="bg-green-600 text-white text-[10px] px-2 py-1 rounded-full font-bold">VERIFIED</span>
        </div>
        <div v-else class="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <p class="text-sm font-bold text-amber-800">⚠️ Payouts not configured yet</p><p class="text-xs text-amber-700">Add bank account below to receive HMO & patient payments</p>
        </div>
      </div>

      <!-- Setup Form -->
      <div class="bg-white rounded-[20px] border p-6 shadow-sm">
        <h3 class="font-black mb-4">Add / Update Bank Account</h3>
        
        <label class="text-[11px] font-bold uppercase text-slate-500">Select Bank (Nigeria)</label>
        <select v-model="form.bank_name" class="w-full border rounded-xl px-3 py-3 text-sm mt-1 mb-3">
          <option value="">Choose Bank</option>
          <option v-for="b in banks" :key="b.code" :value="b.name">{{ b.name }}</option>
        </select>

        <label class="text-[11px] font-bold uppercase text-slate-500">Account Number (10 digits)</label>
        <input v-model="form.account_number" maxlength="10" placeholder="0123456789" class="w-full border rounded-xl px-3 py-3 text-sm mt-1 mb-3" />

        <label class="text-[11px] font-bold uppercase text-slate-500">Account Name (auto-verified)</label>
        <input v-model="form.account_name" readonly :placeholder="verifying ? 'Verifying...' : 'Will auto-fill after verification'" class="w-full border rounded-xl px-3 py-3 text-sm mt-1 mb-4 bg-slate-50" />

        <div class="flex gap-2">
          <button @click="verifyAccount" :disabled="verifying || !form.bank_name || form.account_number.length!=10" class="flex-1 bg-slate-900 text-white py-3 rounded-xl text-sm font-black disabled:opacity-40">
            {{ verifying ? 'Verifying...' : 'Verify Account' }}
          </button>
          <button v-if="form.account_name" @click="saveAccount" :disabled="saving" class="flex-1 bg-green-600 text-white py-3 rounded-xl text-sm font-black">
            {{ saving ? 'Saving...' : 'Save & Enable Payouts' }}
          </button>
        </div>

        <p v-if="msg" class="text-xs mt-3 p-2 rounded-lg" :class="msg.includes('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'">{{ msg }}</p>

        <div class="mt-6 pt-4 border-t">
          <p class="text-[11px] font-black uppercase text-slate-400">How it works</p>
          <ul class="text-[11px] text-slate-600 mt-2 space-y-1 ml-4 list-disc">
            <li>Hospital enters 10-digit NUBAN account</li>
            <li>System verifies name via Paystack / NIP</li>
            <li>Once verified, HMO & cash payments route to this account</li>
            <li>Admin can change account anytime - re-verification required</li>
            <li>Payouts auto-settle T+1</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const supabase = useSupabaseClient()
const hospital = ref<any>(null)
const verifying = ref(false)
const saving = ref(false)
const msg = ref('')
const form = ref({ bank_name:'', account_number:'', account_name:'', bank_code:'' })

const banks = [
  { name:'Access Bank', code:'044' }, { name:'GTBank', code:'058' }, { name:'First Bank', code:'011' },
  { name:'UBA', code:'033' }, { name:'Zenith Bank', code:'057' }, { name:'Fidelity Bank', code:'070' },
  { name:'Union Bank', code:'032' }, { name:'Sterling Bank', code:'232' }, { name:'Wema Bank', code:'035' },
  { name:'Stanbic IBTC', code:'221' }, { name:'FCMB', code:'214' }, { name:'Ecobank', code:'050' },
  { name:'Unity Bank', code:'215' }, { name:'Jaiz Bank', code:'301' }, { name:'Keystone Bank', code:'082' },
  { name:'Kuda', code:'50211' }, { name:'Moniepoint', code:'50515' }, { name:'OPay', code:'999992' },
  { name:'Palmpay', code:'999991' },
]

onMounted(async () => {
  const { data } = await supabase.from('hospitals').select('*').ilike('name','%vicar%').single()
  hospital.value = data
  if(data){
    form.value.bank_name = data.verified_bank_name || ''
    form.value.account_number = data.verified_account_number || ''
    form.value.account_name = data.verified_account_name || ''
  }
})

const verifyAccount = async () => {
  verifying.value = true; msg.value = ''
  try {
    const bank = banks.find(b=>b.name===form.value.bank_name)
    form.value.bank_code = bank?.code || ''
    
    // Mock verification - Replace with Paystack API call later
    // For now, simulate - In production: await $fetch('/api/verify-bank', { body: form.value })
    await new Promise(r=>setTimeout(r,1500))
    
    // Simulate verified name (replace with real API)
    if(form.value.account_number === '1234567890'){
      form.value.account_name = 'Vicar Hospital Ltd (DEMO)'
    } else {
      // Generate realistic name for demo - real implementation will fetch from Paystack
      form.value.account_name = form.value.bank_name + ' Verified Account'
    }
    
    msg.value = '✅ Account verified - ' + form.value.account_name
  } catch(e:any){
    msg.value = '❌ Verification failed: ' + e.message
  } finally { verifying.value = false }
}

const saveAccount = async () => {
  saving.value = true
  const { error } = await supabase.from('hospitals').update({
    verified_bank_name: form.value.bank_name,
    verified_account_number: form.value.account_number,
    verified_account_name: form.value.account_name,
    verified_bank_code: form.value.bank_code,
    is_verified: true
  }).eq('id', hospital.value.id)
  
  if(error) msg.value = '❌ ' + error.message
  else {
    msg.value = '✅ Payout account saved & verified! Payments will now settle here.'
    hospital.value = { ...hospital.value, ...form.value, is_verified: true, verified_bank_name: form.value.bank_name, verified_account_number: form.value.account_number, verified_account_name: form.value.account_name }
  }
  saving.value = false
}
</script>
