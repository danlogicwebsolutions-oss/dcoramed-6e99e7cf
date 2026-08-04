import React from 'react'
import {
  Body, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import {
  BRAND, main, container, header, brandName, brandTag, h1, paragraph, card,
  rowLabel, rowValue, footer,
} from './_brand'

interface Props {
  alertTitle?: string
  severity?: string
  kind?: string
  message?: string
  occurredAt?: string
  contextLines?: string[]
}

const Email = ({
  alertTitle = 'Platform alert', severity = 'warning', kind = 'system',
  message, occurredAt, contextLines = [],
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`D-Coramed ${severity} alert: ${alertTitle}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>{`${severity} · operations alert`}</Text>
        </Section>
        <Heading style={h1}>{alertTitle}</Heading>
        <Text style={paragraph}>{message || 'An operational event needs your attention.'}</Text>
        <Section style={card}>
          <Text style={rowLabel}>Alert type</Text>
          <Text style={rowValue}>{kind}</Text>
          <Text style={rowLabel}>Severity</Text>
          <Text style={rowValue}>{severity}</Text>
          <Text style={rowLabel}>Occurred at</Text>
          <Text style={rowValue}>{occurredAt ?? 'just now'}</Text>
          {contextLines.length ? (
            <>
              <Text style={rowLabel}>Context</Text>
              {contextLines.map((line) => (
                <Text key={line} style={{ ...rowValue, fontWeight: 400, marginBottom: '6px' }}>{line}</Text>
              ))}
            </>
          ) : null}
        </Section>
        <Text style={paragraph}>
          Full history, occurrence counts and acknowledgement live in the admin
          alert log inside your platform console.
        </Text>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} internal operations · {BRAND.operator}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) =>
    `[D-Coramed ${String(d?.severity ?? 'alert').toUpperCase()}] ${d?.alertTitle ?? 'Platform alert'}`,
  displayName: 'Admin operations alert',
  previewData: {
    alertTitle: 'AI triage failed',
    severity: 'critical',
    kind: 'triage_failure',
    message: 'The triage model returned an unparsable response.',
    occurredAt: 'Tue, 4 Aug 2026 · 17:05 WAT',
    contextLines: ['patient_user_id: 3f0c…a91', 'turns: 4', 'status: 502'],
  },
} satisfies TemplateEntry
