import { supabase } from '@/integrations/supabase/client'

export async function createServiceRequestWithWallet(params: any) {
  // 1. Create request
  const { data: request, error } = await supabase.from('hospital_service_requests').insert(params).select().single()
  if (error) throw error

  try {
    // 2. Check patient payment method
    const { data: patient } = await supabase.from('hospital_patients').select('payment_method').eq('patient_id', params.hospital_patient_id).single()

    if (patient?.payment_method === 'wallet') {
      // Get price
      const { data: priceRow } = await supabase.from('service_prices').select('price').eq('service_key', params.service_key).single()
      const amount = priceRow?.price || 5000

      const { data: result } = await supabase.rpc('deduct_wallet', {
        p_patient_id: params.hospital_patient_id,
        p_amount: amount,
        p_service_key: params.service_key,
        p_service_label: params.service_label,
        p_reference_id: request.id,
        p_desc: `${params.service_label} for ${params.patient_name}`
      })

      if (result?.success) {
        await supabase.from('hospital_service_requests').update({ billing_status: 'paid', workflow_status: 'in_progress' }).eq('id', request.id)
        return {...request, paid: true, new_balance: result.new_balance }
      } else {
        console.warn('Wallet deduct failed:', result?.message)
      }
    }
  } catch (e) {
    console.warn('Wallet auto-deduct skipped:', e)
  }

  return request
}
