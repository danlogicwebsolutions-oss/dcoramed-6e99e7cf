// @ts-nocheck
import { supabase } from '@/integrations/supabase/client'

export type EligibilityResult = {
  status: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'NOT_FOUND' | 'ERROR'
  enrolleeName?: string
  planName?: string
  expiryDate?: string
  message: string
  provider: string
  enrolleeId: string
}

// One adapter per portal. For now they call the real endpoint if configured,
// otherwise they return a MOCK result so you can test the UI today.
// When you get real credentials from each HMO, just fill base_url + api_key in Super Admin and replace the mock block.
export async function checkEligibility(params: {
  provider: string
  enrolleeId: string
  hospitalId: string
  patientId?: string
  dob?: string
}): Promise<EligibilityResult> {
  const { provider, enrolleeId, hospitalId, patientId } = params
  const cleanId = enrolleeId.trim().toUpperCase()

  // 1. Get integration config from Super Admin
  const { data: cfg } = await supabase.from('api_integrations').select('*').eq('provider', provider).single()

  if (!cfg?.enabled) {
    return { status: 'ERROR', provider, enrolleeId: cleanId, message: `${provider} eligibility is not enabled by Super Admin yet. Ask Super Admin to enable it.` }
  }

  let result: EligibilityResult

  try {
    // 2. If no real base_url yet, use TEST MODE (mock) so Doramed works today
    if (!cfg.base_url) {
      // Mock rule for testing: IDs ending in 0 = not eligible, others = eligible
      const isEligible = !cleanId.endsWith('0')
      result = isEligible
        ? { status: 'ELIGIBLE', provider, enrolleeId: cleanId, enrolleeName: 'Test Enrollee (Mock)', planName: 'Standard Plan (Mock)', expiryDate: '2027-12-31', message: 'Eligible - TEST MODE. Connect real API in Super Admin to verify live.' }
        : { status: 'NOT_ELIGIBLE', provider, enrolleeId: cleanId, message: 'Not eligible - TEST MODE. Plan expired or suspended.' }
    } else {
      // 3. REAL MODE: Call the portal's API via Supabase Edge Function proxy (avoids CORS + hides key)
      // You will create one Edge Function `check-eligibility` that forwards to cfg.base_url + cfg.eligibility_endpoint with cfg.api_key
      const { data, error } = await supabase.functions.invoke('check-eligibility', {
        body: { provider, enrolleeId: cleanId, dob: params.dob, baseUrl: cfg.base_url, endpoint: cfg.eligibility_endpoint, apiKey: cfg.api_key }
      })
      if (error) throw error
      // Normalize every portal's different response into one shape
      result = normalizePortalResponse(provider, cleanId, data)
    }
  } catch (e: any) {
    result = { status: 'ERROR', provider, enrolleeId: cleanId, message: `Portal error: ${e.message}` }
  }

  // 4. Log every check for audit (Super Admin can see it)
  await supabase.from('eligibility_checks').insert({
    hospital_id: hospitalId,
    patient_id: patientId || null,
    provider,
    enrollee_id: cleanId,
    status: result.status,
    enrollee_name: result.enrolleeName || null,
    plan_name: result.planName || null,
    expiry_date: result.expiryDate || null,
    raw_response: result as any,
  })

  return result
}

function normalizePortalResponse(provider: string, enrolleeId: string, data: any): EligibilityResult {
  // Each HMO returns different JSON. Map them all to one shape here.
  // NHIS: { status: 'active', name, plan, expiry }
  // AVON: { eligible: true, member_name, plan_name }
  // HYGEIA: { data: { is_active, full_name } }
  // Add a case per portal as you get their real docs.
  const d = data?.data || data || {}
  const active = d.status === 'active' || d.eligible === true || d.is_active === true || d.isEligible === true
  if (data?.not_found || d.not_found) return { status: 'NOT_FOUND', provider, enrolleeId, message: 'Enrollee ID not found on this portal.' }
  if (!active) return { status: 'NOT_ELIGIBLE', provider, enrolleeId, message: d.message || 'Not eligible on this portal.' }
  return {
    status: 'ELIGIBLE',
    provider,
    enrolleeId,
    enrolleeName: d.name || d.member_name || d.full_name || d.enrollee_name,
    planName: d.plan || d.plan_name || d.planName,
    expiryDate: d.expiry || d.expiry_date || d.expiryDate,
    message: 'Eligible',
  }
}
