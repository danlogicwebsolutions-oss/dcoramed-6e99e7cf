import * as React from 'react'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from '@react-email/components'
import {
  BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, card, footer,
} from './_brand'

interface MagicLinkEmailProps {
  siteName?: string
  confirmationUrl?: string
  recipient?: string
}

export const MagicLinkEmail = ({
  siteName = BRAND.siteName,
  confirmationUrl = 'https://dcoramed.com/auth',
  recipient,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your secure {siteName} sign-in link</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Secure Sign-in</Text>
        </Section>
        <Heading style={h1}>Sign in to your portal</Heading>
        <Text style={paragraph}>
          Use the button below to sign in to {siteName}
          {recipient ? ` as ${recipient}` : ''}. You will land straight in your
          own portal — no password needed.
        </Text>
        <Section style={{ margin: '4px 0 22px' }}>
          <Button href={confirmationUrl} style={button}>Sign in to D-Coramed</Button>
        </Section>
        <Section style={card}>
          <Text style={{ ...paragraph, margin: 0 }}>
            This link is single-use and expires shortly. If you did not request
            it, you can safely ignore this email — nobody can access your health
            record without it.
          </Text>
        </Section>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}<br />
          Need help? {BRAND.supportEmail}
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail
