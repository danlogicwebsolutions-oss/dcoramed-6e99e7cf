// Shared D-Coramed email brand tokens. Email clients need inline styles, so
// these are plain objects rather than Tailwind classes.
export const BRAND = {
  navy: '#0F172A',
  navySoft: '#1E293B',
  teal: '#14B8A6',
  tealDark: '#6D4C9A',
  slate: '#475569',
  border: '#E2E8F0',
  siteName: 'D-Coramed',
  operator: 'Dan Logic Web Solutions',
  supportEmail: 'danlogicwebsolutions@dcoramed.com',
  cac: 'CAC BNR: 9473019',
  ndpc: 'NDPC/DCP/12884',
}

export const main = {
  backgroundColor: '#ffffff',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  color: BRAND.navy,
}

export const container = {
  maxWidth: '560px',
  margin: '0 auto',
  padding: '24px',
}

export const header = {
  backgroundColor: BRAND.navy,
  borderRadius: '14px',
  padding: '22px 24px',
  marginBottom: '24px',
}

export const brandName = {
  color: '#ffffff',
  fontSize: '20px',
  fontWeight: 700,
  letterSpacing: '1px',
  margin: '0',
}

export const brandTag = {
  color: BRAND.teal,
  fontSize: '10px',
  letterSpacing: '3px',
  textTransform: 'uppercase' as const,
  margin: '4px 0 0',
}

export const h1 = {
  fontSize: '22px',
  fontWeight: 700,
  color: BRAND.navy,
  margin: '0 0 12px',
}

export const paragraph = {
  fontSize: '15px',
  lineHeight: '24px',
  color: BRAND.slate,
  margin: '0 0 14px',
}

export const button = {
  backgroundColor: BRAND.teal,
  color: '#062521',
  fontWeight: 700,
  fontSize: '14px',
  borderRadius: '10px',
  padding: '13px 24px',
  textDecoration: 'none',
  display: 'inline-block',
}

export const card = {
  border: `1px solid ${BRAND.border}`,
  borderRadius: '12px',
  padding: '16px 18px',
  margin: '0 0 18px',
}

export const rowLabel = {
  fontSize: '12px',
  color: '#94A3B8',
  textTransform: 'uppercase' as const,
  letterSpacing: '1px',
  margin: '0',
}

export const rowValue = {
  fontSize: '15px',
  color: BRAND.navy,
  fontWeight: 600,
  margin: '2px 0 12px',
}

export const footer = {
  fontSize: '11px',
  lineHeight: '18px',
  color: '#94A3B8',
  borderTop: `1px solid ${BRAND.border}`,
  paddingTop: '16px',
  marginTop: '8px',
}