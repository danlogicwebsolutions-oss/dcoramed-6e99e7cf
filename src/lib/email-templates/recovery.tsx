import * as React from 'react'
import {
  Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text,
} from '@react-email/components'
import {
  BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, card, footer,
} from './_brand'

interface RecoveryEmailProps {
  siteName?: string
  confirmationUrl?: string
  recipient?: string
}

export const RecoveryEmail = ({
  siteName = BRAND.siteName,
  confirmationUrl = 'https://dcoramed.com/reset-password',
  recipient,
}: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Reset your {siteName} password</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Password Reset</Text>
        </Section>
        <Heading style={h1}>Reset your password</Heading>
        <Text style={paragraph}>
          We received a request to reset the password for
          {recipient ? ` ${recipient}` : ' your account'} on {siteName}.
          Choose a new password using the secure link below.
        </Text>
        <Section style={{ margin: '4px 0 22px' }}>
          <Button href={confirmationUrl} style={button}>Reset my password</Button>
        </Section>
        <Section style={card}>
          <Text style={{ ...paragraph, margin: 0 }}>
            This link expires shortly and can only be used once. If you did not
            request a reset, ignore this email — your password stays unchanged.
            Never share this link with anyone, including D-Coramed staff.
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

export default RecoveryEmail
