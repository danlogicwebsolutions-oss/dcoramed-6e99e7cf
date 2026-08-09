import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, footer } from './_brand'

interface Props {
  reference?: string
  fullName?: string
  fromEmail?: string
  phone?: string
  topic?: string
  message?: string
  consentText?: string
}

/** Internal routing email for a public support / contact form submission. */
const Email = ({ reference, fullName, fromEmail, phone, topic, message, consentText }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`New support message from ${fullName ?? 'a visitor'}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Support inbox</Text>
        </Section>
        <Heading style={h1}>New support message</Heading>
        <Text style={paragraph}>Reference: {reference ?? '—'}</Text>
        <Text style={paragraph}>
          <strong>Name:</strong> {fullName ?? '—'}<br />
          <strong>Email:</strong> {fromEmail ?? '—'}<br />
          <strong>Phone:</strong> {phone || '—'}<br />
          <strong>Topic:</strong> {topic ?? '—'}
        </Text>
        <Text style={{ ...paragraph, whiteSpace: 'pre-wrap' }}>{message ?? ''}</Text>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          Consent captured: {consentText ?? '—'}<br />
          {BRAND.siteName} · {BRAND.operator}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) =>
    `[D-Coramed support] ${String(data?.topic ?? 'enquiry').replace(/_/gu, ' ')} — ${data?.fullName ?? 'visitor'}`,
  displayName: 'Support message (internal)',
  previewData: {
    reference: '00000000-0000-0000-0000-000000000000',
    fullName: 'Ada Obi', fromEmail: 'ada@example.com', topic: 'patient_support',
    message: 'I need help with my booking.',
  },
} satisfies TemplateEntry
