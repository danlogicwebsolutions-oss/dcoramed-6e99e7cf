import React from 'react'
import {
  Body, Container, Head, Heading, Hr, Html, Preview, Section, Text, Button,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import {
  BRAND, main, container, header, brandName, brandTag, h1, paragraph, button,
  card, rowLabel, rowValue, footer,
} from './_brand'

export type CredentialEventKind =
  | 'upload_received'
  | 'documents_submitted'
  | 'document_viewed'
  | 'approved'
  | 'rejected'
  | 'licence_expiring'
  | 'licence_expired'

interface Props {
  providerName?: string
  event?: CredentialEventKind
  statusLabel?: string
  detail?: string
  reason?: string
  occurredAt?: string
  missingItems?: string[]
  portalUrl?: string
}

const COPY: Record<CredentialEventKind, { heading: string; body: string; preview: string }> = {
  upload_received: {
    heading: 'We received your document',
    body: 'A new credential document has been added to your D-Coramed verification file. Nothing else is needed for this file unless our team asks for a clearer copy.',
    preview: 'D-Coramed received a credential document',
  },
  documents_submitted: {
    heading: 'Your credentials are in the review queue',
    body: 'Thank you — your credential file has been submitted. Our compliance team reviews submissions against the MDCN, CAC and NDPC registers.',
    preview: 'Your D-Coramed credentials are under review',
  },
  document_viewed: {
    heading: 'A reviewer opened your documents',
    body: 'A D-Coramed verification administrator has opened one of your uploaded credential documents as part of the review. This message is a transparency notice — no action is required.',
    preview: 'A reviewer opened your D-Coramed credentials',
  },
  approved: {
    heading: 'Your practice is verified',
    body: 'Our compliance team has verified your credentials. You can now publish availability, run consultations and receive split payouts.',
    preview: 'Your D-Coramed provider account is approved',
  },
  rejected: {
    heading: 'Your application needs attention',
    body: 'We were unable to approve your credential file as submitted. Upload clearer or updated documents and resubmit — it goes straight back into the queue.',
    preview: 'Update on your D-Coramed provider application',
  },
  licence_expiring: {
    heading: 'Your practising licence expires soon',
    body: 'Our automated credential checker flagged your practising licence as nearing expiry. Renew it with the MDCN/SMOH and upload the new document to your credential file so your verified status never lapses.',
    preview: 'Your D-Coramed practising licence expires soon',
  },
  licence_expired: {
    heading: 'Your practising licence has expired',
    body: 'Our automated credential checker found that your practising licence has passed its expiry date. Upload a renewed licence now — your verification and ability to accept bookings lapse until it is replaced.',
    preview: 'Action required: your practising licence has expired',
  },
}

const Email = ({
  providerName, event = 'documents_submitted', statusLabel = 'Under review',
  detail, reason, occurredAt, missingItems = [], portalUrl = 'https://dcoramed.com/credentials',
}: Props) => {
  const copy = COPY[event] ?? COPY.documents_submitted
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{copy.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Text style={brandName}>D-CORAMED</Text>
            <Text style={brandTag}>Credential verification</Text>
          </Section>
          <Heading style={h1}>{copy.heading}</Heading>
          <Text style={paragraph}>
            {providerName ? `Dear ${providerName}, ` : 'Hello, '}{copy.body}
          </Text>
          <Section style={card}>
            <Text style={rowLabel}>Current status</Text>
            <Text style={rowValue}>{statusLabel}</Text>
            {detail ? (
              <>
                <Text style={rowLabel}>Detail</Text>
                <Text style={{ ...rowValue, fontWeight: 400 }}>{detail}</Text>
              </>
            ) : null}
            {reason ? (
              <>
                <Text style={rowLabel}>Reviewer note</Text>
                <Text style={{ ...rowValue, fontWeight: 400 }}>{reason}</Text>
              </>
            ) : null}
            {occurredAt ? (
              <>
                <Text style={rowLabel}>Recorded at</Text>
                <Text style={rowValue}>{occurredAt}</Text>
              </>
            ) : null}
            {missingItems.length ? (
              <>
                <Text style={rowLabel}>Still outstanding</Text>
                {missingItems.map((m) => (
                  <Text key={m} style={{ ...rowValue, fontWeight: 400, marginBottom: '4px' }}>• {m}</Text>
                ))}
              </>
            ) : null}
          </Section>
          <Section style={{ margin: '22px 0' }}>
            <Button href={portalUrl} style={button}>Open my credential file</Button>
          </Section>
          <Hr style={{ borderColor: BRAND.border }} />
          <Text style={footer}>
            {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}<br />
            Compliance queries: {BRAND.supportEmail}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => {
    const e = (d?.event ?? 'documents_submitted') as CredentialEventKind
    return (COPY[e] ?? COPY.documents_submitted).preview
  },
  displayName: 'Credential status update',
  previewData: {
    providerName: 'Dr Amaka Obi',
    event: 'documents_submitted',
    statusLabel: 'Under review',
    detail: '3 field(s) submitted for review',
    occurredAt: 'Wed, 5 Aug 2026 · 14:20 WAT',
    missingItems: ['NDPC registration certificate'],
  },
} satisfies TemplateEntry