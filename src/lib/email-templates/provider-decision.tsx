import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, footer } from './_brand'

interface Props {
  providerName?: string
  decision?: 'approved' | 'rejected'
  reason?: string
  portalUrl?: string
}

const Email = ({ providerName, decision = 'approved', reason, portalUrl = 'https://dcoramed.com/dashboard' }: Props) => {
  const approved = decision === 'approved'
  return (
    <Html lang="en" dir="ltr">
      <Head />
      <Preview>{approved ? 'Your D-Coramed provider account is approved.' : 'Update on your D-Coramed provider application.'}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Text style={brandName}>D-CORAMED</Text>
            <Text style={brandTag}>Credential Review</Text>
          </Section>
          <Heading style={h1}>
            {approved ? 'Your practice is verified' : 'Your application needs attention'}
          </Heading>
          <Text style={paragraph}>
            {providerName ? `Dear ${providerName}, ` : 'Hello, '}
            {approved
              ? 'our compliance team has verified your credentials. You can now publish availability, run consultations and receive split payouts.'
              : 'we were unable to approve your application at this time.'}
          </Text>
          {!approved && reason ? (
            <Text style={paragraph}><strong>Reviewer note:</strong> {reason}</Text>
          ) : null}
          <Section style={{ margin: '22px 0' }}>
            <Button href={portalUrl} style={button}>
              {approved ? 'Go to my provider portal' : 'Review my application'}
            </Button>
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
  subject: (data: Record<string, any>) =>
    data?.decision === 'rejected'
      ? 'Update on your D-Coramed provider application'
      : 'Your D-Coramed provider account is approved',
  displayName: 'Provider approval decision',
  previewData: { providerName: 'Dr. Chidi Okafor', decision: 'approved' },
} satisfies TemplateEntry