import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, card, rowLabel, rowValue, footer } from './_brand'

interface Props {
  patientName?: string
  providerName?: string
  scheduledAt?: string
  modality?: string
  amountNgn?: number
  reference?: string
  consultUrl?: string
}

const Email = ({
  patientName, providerName = 'your provider', scheduledAt,
  modality = 'Video consultation', amountNgn, reference,
  consultUrl = 'https://dcoramed.com/appointments',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your D-Coramed consultation is confirmed.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Appointment Confirmed</Text>
        </Section>
        <Heading style={h1}>Your consultation is confirmed</Heading>
        <Text style={paragraph}>
          {patientName ? `Hi ${patientName}, ` : 'Hi, '}your booking has been confirmed.
          Please join a few minutes early with a stable connection.
        </Text>
        <Section style={card}>
          <Text style={rowLabel}>Provider</Text>
          <Text style={rowValue}>{providerName}</Text>
          <Text style={rowLabel}>When</Text>
          <Text style={rowValue}>{scheduledAt ?? 'See your portal'}</Text>
          <Text style={rowLabel}>Type</Text>
          <Text style={rowValue}>{modality}</Text>
          {amountNgn != null ? (
            <>
              <Text style={rowLabel}>Amount paid</Text>
              <Text style={rowValue}>₦{amountNgn.toLocaleString()}</Text>
            </>
          ) : null}
          {reference ? (
            <>
              <Text style={rowLabel}>Payment reference</Text>
              <Text style={{ ...rowValue, marginBottom: 0 }}>{reference}</Text>
            </>
          ) : null}
        </Section>
        <Section style={{ margin: '4px 0 22px' }}>
          <Button href={consultUrl} style={button}>View my appointment</Button>
        </Section>
        <Text style={paragraph}>
          This email contains no clinical details by design. Diagnoses, prescriptions
          and notes stay inside your encrypted D-Coramed record.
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
  subject: 'Your D-Coramed consultation is confirmed',
  displayName: 'Booking confirmation',
  previewData: {
    patientName: 'Adaeze',
    providerName: 'Dr. Chidi Okafor',
    scheduledAt: 'Tue, 12 Aug 2026 · 10:30 WAT',
    modality: 'Video consultation',
    amountNgn: 15000,
    reference: 'DCM-1754900000-A1B2C3',
  },
} satisfies TemplateEntry