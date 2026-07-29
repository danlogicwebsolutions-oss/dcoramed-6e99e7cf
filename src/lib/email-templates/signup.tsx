import * as React from 'react'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email for D-Coramed Telemedicine</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={hero}>
          <Text style={eyebrow}>D-CORAMED · TELEMEDICINE</Text>
          <Heading style={h1}>Welcome — please confirm your email</Heading>
        </Section>
        <Section style={card}>
          <Text style={text}>
            Thanks for signing up for{' '}
            <Link href={siteUrl} style={link}>
              <strong>{siteName}</strong>
            </Link>
            . D-Coramed connects Nigerian patients with MDCN-verified doctors and licensed hospitals — securely and NDPA-compliantly.
          </Text>
          <Text style={text}>
            Please confirm{' '}
            <Link href={`mailto:${recipient}`} style={link}>{recipient}</Link>{' '}
            to activate your account.
          </Text>
          <Button style={button} href={confirmationUrl}>Verify email</Button>
          <Text style={footer}>
            Didn't create an account? You can safely ignore this email.<br />
            D-Coramed · Dan Logic Web Solutions · danlogicwebsolutions@dcoramed.com
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail

const main = { backgroundColor: '#ffffff', fontFamily: '-apple-system, Segoe UI, Roboto, Arial, sans-serif', color: '#0F172A' }
const container = { maxWidth: '560px', margin: '0 auto', padding: '24px' }
const hero = { background: 'linear-gradient(135deg,#0F172A,#134e4a)', borderRadius: '16px 16px 0 0', padding: '28px', color: '#ffffff' }
const eyebrow = { fontSize: '11px', letterSpacing: '0.22em', color: '#14B8A6', margin: '0 0 8px', fontWeight: 700 as const }
const h1 = { fontSize: '22px', fontWeight: 700 as const, color: '#ffffff', margin: 0 }
const card = { background: '#ffffff', border: '1px solid #e5e7eb', borderTop: 'none', borderRadius: '0 0 16px 16px', padding: '28px' }
const text = { fontSize: '14px', color: '#334155', lineHeight: '1.6', margin: '0 0 16px' }
const link = { color: '#0f766e', textDecoration: 'underline' }
const button = { backgroundColor: '#14B8A6', color: '#0F172A', fontSize: '14px', fontWeight: 600 as const, borderRadius: '10px', padding: '12px 22px', textDecoration: 'none', display: 'inline-block' }
const footer = { fontSize: '12px', color: '#64748b', margin: '28px 0 0', lineHeight: '1.6' }
