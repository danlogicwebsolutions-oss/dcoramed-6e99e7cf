import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, footer } from './_brand'

interface Props {
  heading?: string
  bodyText?: string
  ctaUrl?: string
  ctaLabel?: string
}

/**
 * Generic NDPA-safe booking lifecycle notice (consultation started, queue
 * position, reschedule, cancellation). No clinical detail ever appears here —
 * the caller supplies plain, already-sanitised copy.
 */
const Email = ({ heading = 'D-Coramed update', bodyText = '', ctaUrl, ctaLabel = 'Open D-Coramed' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{heading}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Telemedicine</Text>
        </Section>
        <Heading style={h1}>{heading}</Heading>
        {String(bodyText)
          .split('\n')
          .filter((line) => line.trim().length > 0)
          .map((line, i) => (
            <Text key={i} style={paragraph}>{line}</Text>
          ))}
        {ctaUrl ? (
          <Section style={{ margin: '22px 0' }}>
            <Button href={ctaUrl} style={button}>{ctaLabel}</Button>
          </Section>
        ) : null}
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}<br />
          No clinical details are shared by email (NDPA 2023).
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => data?.subject || data?.heading || 'D-Coramed update',
  displayName: 'Booking lifecycle notice',
  previewData: {
    heading: 'Your consultation room is open',
    bodyText: 'Your consultation has started automatically.',
    ctaUrl: 'https://dcoramed.com/appointments',
    ctaLabel: 'Join the consulting room',
  },
} satisfies TemplateEntry
