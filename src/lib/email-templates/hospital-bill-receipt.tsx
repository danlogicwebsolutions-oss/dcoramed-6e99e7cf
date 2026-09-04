import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, footer } from './_brand'

interface Item {
  description?: string
  quantity?: number
  amount?: string
}

interface Props {
  patientName?: string
  hospitalName?: string
  invoiceNumber?: string
  amount?: string
  paidAt?: string
  items?: Item[]
}

/**
 * Receipt for a hospital bill paid online. Carries the visit's charges only —
 * no diagnosis, no clinical notes.
 */
const Email = ({
  patientName,
  hospitalName = 'the hospital',
  invoiceNumber = '',
  amount = '',
  paidAt = '',
  items = [],
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`Payment received — ${hospitalName}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Hospital billing</Text>
        </Section>
        <Heading style={h1}>Payment received</Heading>
        <Text style={paragraph}>
          {patientName ? `Hello ${patientName}, ` : 'Hello, '}
          {hospitalName} has received your payment{amount ? ` of ${amount}` : ''}
          {invoiceNumber ? ` for bill ${invoiceNumber}` : ''}
          {paidAt ? ` on ${paidAt}` : ''}. This email is your receipt.
        </Text>
        {items.length ? (
          <Section style={{ margin: '18px 0' }}>
            {items.map((it, i) => (
              <Text key={i} style={paragraph}>
                {it.description ?? 'Item'}
                {it.quantity && it.quantity > 1 ? ` × ${it.quantity}` : ''} — {it.amount ?? ''}
              </Text>
            ))}
          </Section>
        ) : null}
        <Text style={paragraph}>
          Keep this receipt for your records. If anything looks wrong, contact {hospitalName} directly.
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
    `Payment received — ${data?.hospitalName || 'your hospital bill'}`,
  displayName: 'Hospital bill receipt',
  previewData: {
    patientName: 'Ada Obi',
    hospitalName: 'Vicar Hospital',
    invoiceNumber: 'INV-000241',
    amount: '₦18,500',
    paidAt: '4 September 2026, 6:12 pm',
    items: [
      { description: 'Doctor consultation', quantity: 1, amount: '₦10,000' },
      { description: 'Malaria parasite test', quantity: 1, amount: '₦4,500' },
      { description: 'Pharmacy dispensing', quantity: 2, amount: '₦4,000' },
    ],
  },
} satisfies TemplateEntry

export default Email
