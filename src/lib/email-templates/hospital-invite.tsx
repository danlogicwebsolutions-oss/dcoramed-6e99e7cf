import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, footer } from './_brand'

interface Props {
  hospitalName?: string
  roleLabel?: string
  fullName?: string
  joinUrl?: string
  inviteCode?: string
  loginEmail?: string
  tempPassword?: string
}

/**
 * Hospital staff invitation. Carries no clinical or personal health data —
 * only the workplace, the job role and the one-time join link.
 */
const Email = ({
  hospitalName = 'your hospital',
  roleLabel = 'staff member',
  fullName,
  joinUrl = 'https://www.dcoramed.com/hospital-join',
  inviteCode = '',
  loginEmail = '',
  tempPassword = '',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`You are invited to join ${hospitalName} on D-Coramed`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Hospital workflow</Text>
        </Section>
        <Heading style={h1}>You have been invited to {hospitalName}</Heading>
        <Text style={paragraph}>
          {fullName ? `Hello ${fullName}, ` : 'Hello, '}
          the administrator of <strong>{hospitalName}</strong> has invited you to work on
          D-Coramed as a <strong>{roleLabel}</strong>.
        </Text>
        <Text style={paragraph}>
          Click the button below, sign in (or create your account) with this same email
          address, and your department workstation opens automatically.
        </Text>
        <Section style={{ margin: '22px 0' }}>
          <Button href={joinUrl} style={button}>Accept invitation</Button>
        </Section>
        {loginEmail ? (
          <Text style={paragraph}>
            Sign-in email: <strong>{loginEmail}</strong>
            {tempPassword ? (
              <>
                <br />
                Temporary password: <strong>{tempPassword}</strong>
                <br />
                Please change this password after your first sign-in.
              </>
            ) : (
              <>
                <br />
                Use the D-Coramed password you already have for this email address.
              </>
            )}
          </Text>
        ) : null}
        {inviteCode ? (
          <Text style={paragraph}>
            If the button does not work, open {joinUrl} and paste this invitation code:{' '}
            <strong>{inviteCode}</strong>
          </Text>
        ) : null}
        <Text style={paragraph}>
          This invitation expires in 14 days. If you were not expecting it, simply ignore this email.
        </Text>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `You're invited to join ${data?.hospitalName || 'a hospital'} on D-Coramed`,
  displayName: 'Hospital staff invitation',
  previewData: {
    hospitalName: 'Coramed Specialist Hospital',
    roleLabel: 'Receptionist',
    fullName: 'Chinwe Okafor',
    joinUrl: 'https://www.dcoramed.com/hospital-join?token=example-token',
    inviteCode: 'example-token',
    loginEmail: 'chinwe@example.com',
    tempPassword: 'Kbfjrtq-4821',
  },
} satisfies TemplateEntry

export default Email
