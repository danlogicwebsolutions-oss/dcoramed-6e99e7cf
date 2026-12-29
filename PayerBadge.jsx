export default function PayerBadge({ patient }) {
  const rawPayer = (patient?.payer_type || patient?.patient_type || patient?.insurance_type || '').toLowerCase();
  const hmo = (patient?.hmo_name || '').trim();
  let payer = rawPayer;
  if (hmo.toLowerCase() === 'nhis') payer = 'nhis';
  else if (!payer || payer === 'private') {
    if (hmo && hmo.toLowerCase() !== 'private') payer = 'hmo';
    else payer = 'private';
  }
  const base = "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[12px] font-black uppercase tracking-wide whitespace-nowrap";
  if (payer === 'nhis') return <span className={`${base} bg-green-100 text-green-800 border-green-700`}>REGULAR NHIS</span>;
  if (payer === 'hmo') return <span className={`${base} bg-purple-100 text-purple-800 border-purple-700`}>PRIVATE HMO {hmo ? `• ${hmo.toUpperCase()}` : ''}</span>;
  return <span className={`${base} bg-red-100 text-red-800 border-red-700`}>PRIVATE</span>;
}
