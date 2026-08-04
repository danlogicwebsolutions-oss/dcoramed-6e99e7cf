import React from 'react'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import {
  BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, card,
  rowLabel, rowValue, footer,
} from './_brand'

interface Props {
  providerName?: string
  patientRef?: string
  scheduledAt?: string
  amountNgn?: number
  inboxUrl?: string
}

const Email = ({
  providerName = 'Doctor', patientRef, scheduledAt, amountNgn,
  inboxUrl = 'https://dcoramed.com/booking-inbox',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>A new D-Coramed consultation request is waiting for you.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>New Booking Request</Text>
        </Section>
        <Heading style={h1}>You have a new consultation request</Heading>
        <Text style={paragraph}>
          Hi {providerName}, a patient has requested a consultation with you.
          Review and confirm it from your booking inbox.
        </Text>
        <Section style={card}>
          <Text style={rowLabel}>Patient reference</Text>
          <Text style={rowValue}>{patientRef ?? 'See your portal'}</Text>
          <Text style={rowLabel}>Requested time</Text>
          <Text style={rowValue}>{scheduledAt ?? 'See your portal'}</Text>
          {amountNgn != null ? (
            <>
              <Text style={rowLabel}>Your share</Text>
              <Text style={{ ...rowValue, marginBottom: 0 }}>₦{amountNgn.toLocaleString()}</Text>
            </>
          ) : null}
        </Section>
        <Section style={{ margin: '4px 0 22px' }}>
          <Button href={inboxUrl} style={button}>Open booking inbox</Button>
        </Section>
        <Text style={paragraph}>
          No patient identity or clinical detail is included in this email by
          design. Everything stays inside the encrypted D-Coramed record.
        </Text>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}<br />
          Need help? {BRAND.supportEmail}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'New D-Coramed consultation request',
  displayName: 'Provider booking alert',
  previewData: {
    providerName: 'Dr. Chidi Okafor',
    patientRef: 'DCM-001042',
    scheduledAt: 'Tue, 12 Aug 2026 · 10:30 WAT',
    amountNgn: 12750,
  },
} satisfies TemplateEntry
