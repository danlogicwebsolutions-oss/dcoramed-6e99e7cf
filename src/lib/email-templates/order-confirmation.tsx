import React from 'react'
import {
  Body, Container, Head, Heading, Html, Preview, Section, Text, Button, Hr,
} from '@react-email/components'
import type { TemplateEntry } from './registry'
import { BRAND, main, container, header, brandName, brandTag, h1, paragraph, button, card, rowLabel, rowValue, footer } from './_brand'

interface Props {
  patientName?: string
  orderType?: string
  orderRef?: string
  fulfillerName?: string
  status?: string
  ordersUrl?: string
}

const Email = ({
  patientName, orderType = 'Pharmacy order', orderRef,
  fulfillerName, status = 'Received',
  ordersUrl = 'https://dcoramed.com/prescriptions',
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your D-Coramed order has been received.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Text style={brandName}>D-CORAMED</Text>
          <Text style={brandTag}>Order Update</Text>
        </Section>
        <Heading style={h1}>{orderType} confirmed</Heading>
        <Text style={paragraph}>
          {patientName ? `Hi ${patientName}, ` : 'Hi, '}we've logged your order. You can
          track its progress in your portal at any time.
        </Text>
        <Section style={card}>
          <Text style={rowLabel}>Order type</Text>
          <Text style={rowValue}>{orderType}</Text>
          {orderRef ? (
            <>
              <Text style={rowLabel}>Reference</Text>
              <Text style={rowValue}>{orderRef}</Text>
            </>
          ) : null}
          {fulfillerName ? (
            <>
              <Text style={rowLabel}>Fulfilled by</Text>
              <Text style={rowValue}>{fulfillerName}</Text>
            </>
          ) : null}
          <Text style={rowLabel}>Status</Text>
          <Text style={{ ...rowValue, marginBottom: 0 }}>{status}</Text>
        </Section>
        <Section style={{ margin: '4px 0 22px' }}>
          <Button href={ordersUrl} style={button}>Track my order</Button>
        </Section>
        <Text style={paragraph}>
          Medication names, dosages and results are never included in email. They remain
          in your encrypted D-Coramed record.
        </Text>
        <Hr style={{ borderColor: BRAND.border }} />
        <Text style={footer}>
          {BRAND.siteName} · operated by {BRAND.operator} · {BRAND.cac} · {BRAND.ndpc}<br />
          Need help? {BRAND.supportEmail}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Your D-Coramed order is confirmed',
  displayName: 'Order confirmation',
  previewData: {
    patientName: 'Adaeze',
    orderType: 'Pharmacy order',
    orderRef: 'RX-88213',
    fulfillerName: 'HealthPlus Pharmacy, Lekki',
    status: 'Received — awaiting dispatch',
  },
} satisfies TemplateEntry