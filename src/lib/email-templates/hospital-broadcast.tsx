import React from 'react'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from '@react-email/components'
import { main, container, header, brandName, brandTag, h1, paragraph, footer } from './_brand'

interface Props { hospitalName?: string; title?: string; message?: string; fullName?: string }

/** Hospital-wide message to registered patients. */
const Email = ({ hospitalName = 'Your hospital', title = 'A message from your hospital', message = '', fullName }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{title}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>{hospitalName}</Text>
        </Section>
        <Heading style={h1}>{title}</Heading>
        <Text style={paragraph}>{fullName ? `Hello ${fullName},` : 'Hello,'}</Text>
        <Text style={{ ...paragraph, whiteSpace: 'pre-line' }}>{message}</Text>
        <Text style={footer}>Sent by {hospitalName} via D-CORAMED.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `${d.hospitalName ?? 'Your hospital'}: ${d.title ?? 'Announcement'}`,
  displayName: 'Hospital broadcast',
  previewData: { hospitalName: 'Vicar Hospital', title: 'Free BP check this Saturday', message: 'Come in between 9am and 1pm.' },
}
