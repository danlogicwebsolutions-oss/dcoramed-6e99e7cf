import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, footer } from './_brand'

interface Props {
  name?: string
  portalUrl?: string
  profileNumber?: string
}

const Email = ({ name, portalUrl = 'https://dcoramed.com/dashboard', profileNumber }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your D-Coramed account is ready — secure, NDPA-compliant care.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Healthcare Technology Portal</Text>
        </Section>
        <Heading style={h1}>Welcome{name ? `, ${name}` : ''} 👋</Heading>
        <Text style={paragraph}>
          Your D-Coramed account is active. You can now book MDCN-verified doctors,
          hold encrypted consultations, and access your health records securely.
        </Text>
        {profileNumber ? (
          <Text style={paragraph}>
            Your profile number is <strong>{profileNumber}</strong>. Quote it when contacting support.
          </Text>
        ) : null}
        <Section style={{ margin: '22px 0' }}>
          <Button href={portalUrl} style={button}>Open my portal</Button>
        </Section>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} is operated by {BRAND.operator}. {BRAND.cac} · {BRAND.ndpc}.<br />
          Care is delivered by independently licensed practitioners. Questions? {BRAND.supportEmail}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Welcome to D-Coramed',
  displayName: 'Welcome',
  previewData: { name: 'Adaeze', profileNumber: 'DCM-001042' },
} satisfies TemplateEntry