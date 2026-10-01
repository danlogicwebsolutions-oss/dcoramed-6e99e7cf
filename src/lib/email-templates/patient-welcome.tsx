import React from 'react'
import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text, Hr,
} from '@react-email/components'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, footer } from './_brand'

interface Props {
  fullName?: string
  hospitalName?: string
  fileNumber?: string
  loginId?: string
  tempPassword?: string
  loginUrl?: string
  bookUrl?: string
}

/** Welcome + login details for a patient registered at a hospital reception. */
const Email = ({
  fullName,
  hospitalName = 'your hospital',
  fileNumber = '',
  loginId = '',
  tempPassword = '',
  loginUrl = 'https://dcoramed.com/auth',
  bookUrl = 'https://dcoramed.com/booking',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`Your D-CORAMED account for ${hospitalName} is ready`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Patient account</Text>
        </Section>
        <Heading style={h1}>Welcome to D-CORAMED</Heading>
        <Text style={paragraph}>
          {fullName ? `Hello ${fullName}, ` : 'Hello, '}your patient account for {hospitalName} is ready.
        </Text>
        <Section style={{ background: '#F8FAFC', border: `1px solid ${BRAND.border}`, borderRadius: 8, padding: 16, margin: '16px 0' }}>
          {fileNumber ? <Text style={paragraph}><strong>Hospital file number:</strong> {fileNumber}</Text> : null}
          <Text style={paragraph}><strong>Login:</strong> {loginId}</Text>
          {tempPassword ? <Text style={paragraph}><strong>Temporary password:</strong> {tempPassword}</Text> : null}
          <Text style={paragraph}><strong>Sign in at:</strong> {loginUrl}</Text>
        </Section>
        <Text style={paragraph}>Please change your password after your first sign-in.</Text>
        <Button href={bookUrl} style={{ background: '#0E7490', color: '#FFFFFF', padding: '12px 20px', borderRadius: 8, fontWeight: 600 }}>
          Book Consultation Now
        </Button>
        <Hr style={{ borderColor: BRAND.border, marginTop: 24 }} />
        <Text style={footer}>
          {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Record<string, any>) => `Your D-CORAMED account for ${data?.hospitalName || 'your hospital'} is ready`,
  displayName: 'Patient welcome (hospital registration)',
  previewData: {
    fullName: 'Ada Obi', hospitalName: 'Vicar Specialist Hospital', fileNumber: 'VIC-000123',
    loginId: 'ada@example.com', tempPassword: 'Obi4821-7302',
  },
}
