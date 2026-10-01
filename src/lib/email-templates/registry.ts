import type { ComponentType } from 'react'
import { template as welcomeTemplate } from './welcome'
import { template as bookingConfirmationTemplate } from './booking-confirmation'
import { template as orderConfirmationTemplate } from './order-confirmation'
import { template as providerDecisionTemplate } from './provider-decision'
import { template as providerBookingAlertTemplate } from './provider-booking-alert'
import { template as adminAlertTemplate } from './admin-alert'
import { template as credentialStatusTemplate } from './credential-status'
import { template as lifecycleNoticeTemplate } from './lifecycle-notice'
import { template as supportMessageTemplate } from './support-message'
import { template as hospitalInviteTemplate } from './hospital-invite'
import { template as hospitalBillReceiptTemplate } from './hospital-bill-receipt'
import { template as patientWelcomeTemplate } from './patient-welcome'
import { template as hospitalBroadcastTemplate } from './hospital-broadcast'
import SignupEmail from './signup'
import RecoveryEmail from './recovery'
import MagicLinkEmail from './magic-link'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'hospital-broadcast': hospitalBroadcastTemplate,
  welcome: welcomeTemplate,
  'booking-confirmation': bookingConfirmationTemplate,
  'order-confirmation': orderConfirmationTemplate,
  'provider-decision': providerDecisionTemplate,
  'credential-status': credentialStatusTemplate,
  'provider-booking-alert': providerBookingAlertTemplate,
  'admin-alert': adminAlertTemplate,
  'lifecycle-notice': lifecycleNoticeTemplate,
  'support-message': supportMessageTemplate,
  'hospital-invite': hospitalInviteTemplate,
  'hospital-bill-receipt': hospitalBillReceiptTemplate,
  'patient-welcome': patientWelcomeTemplate,
  // Auth-flow templates. Supabase sends these automatically with real tokens;
  // they are registered here so admins can preview them and send test copies.
  signup: {
    component: SignupEmail,
    subject: 'Confirm your D-Coramed account',
    displayName: 'Signup confirmation',
    previewData: {
      siteName: 'D-Coramed',
      siteUrl: 'https://dcoramed.com',
      recipient: 'patient@example.com',
      confirmationUrl: 'https://dcoramed.com/auth',
    },
  },
  recovery: {
    component: RecoveryEmail,
    subject: 'Reset your D-Coramed password',
    displayName: 'Password reset',
    previewData: {
      siteName: 'D-Coramed',
      siteUrl: 'https://dcoramed.com',
      recipient: 'patient@example.com',
      confirmationUrl: 'https://dcoramed.com/auth',
    },
  },
  'magic-link': {
    component: MagicLinkEmail,
    subject: 'Your D-Coramed sign-in link',
    displayName: 'Magic link',
    previewData: {
      siteName: 'D-Coramed',
      siteUrl: 'https://dcoramed.com',
      recipient: 'patient@example.com',
      confirmationUrl: 'https://dcoramed.com/auth',
    },
  },
}
