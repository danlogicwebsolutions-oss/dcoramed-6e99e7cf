export default function PayerBadge({ patient }) {
  const payer = (patient?.payer_type || '').toLowerCase();
  const hmoName = patient?.hmo_name || patient?.hmo_provider || '';
  if (payer === 'nhis') {
    return <span className="payer-badge payer-nhis">REGULAR NHIS</span>;
  }
  if (payer === 'hmo') {
    return <span className="payer-badge payer-hmo">PRIVATE HMO {hmoName ? `• ${hmoName.toUpperCase()}` : ''}</span>;
  }
  return <span className="payer-badge payer-private">PRIVATE</span>;
}
