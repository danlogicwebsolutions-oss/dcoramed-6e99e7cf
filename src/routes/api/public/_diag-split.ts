import { createFileRoute } from '@tanstack/react-router'
import { getPaystackSecret } from '@/lib/paystack-key'

export const Route = createFileRoute('/api/public/_diag-split')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        if (url.searchParams.get('k') !== 'dcm-tmp-diag-9931') return new Response('no', { status: 404 })
        const secret = getPaystackSecret()
        if (!secret) return new Response('no key', { status: 500 })
        const h = { Authorization: `Bearer ${secret}` }
        const ref = url.searchParams.get('ref')!
        const tx = await (await fetch(`https://api.paystack.co/transaction/verify/${ref}`, { headers: h })).json() as any
        const subs = await (await fetch('https://api.paystack.co/subaccount?perPage=50', { headers: h })).json() as any
        return Response.json({
          tx: {
            status: tx?.data?.status, amount: tx?.data?.amount, fees: tx?.data?.fees,
            fees_split: tx?.data?.fees_split, split: tx?.data?.split,
            subaccount: tx?.data?.subaccount, transaction_charge: tx?.data?.transaction_charge,
            requested_amount: tx?.data?.requested_amount,
          },
          subaccounts: (subs?.data ?? []).map((s: any) => ({
            code: s.subaccount_code, name: s.business_name, pct: s.percentage_charge,
            active: s.active, bank: s.settlement_bank, schedule: s.settlement_schedule,
          })),
        })
      },
    },
  },
})
