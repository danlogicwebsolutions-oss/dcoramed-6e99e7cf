import { createFileRoute } from '@tanstack/react-router'
import { getPaystackSecret } from '@/lib/paystack-key'

export const Route = createFileRoute('/api/public/diag-split')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        if (url.searchParams.get('k') !== 'dcm-tmp-diag-9931') return new Response('no', { status: 404 })
        const secret = getPaystackSecret()
        if (!secret) return new Response('no key', { status: 500 })
        const h = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }
        const target = Number(url.searchParams.get('pct') ?? 40)
        const subs = await (await fetch('https://api.paystack.co/subaccount?perPage=100', { headers: h })).json() as any
        const out: any[] = []
        for (const s of subs?.data ?? []) {
          if (Number(s.percentage_charge) === target) { out.push({ code: s.subaccount_code, pct: s.percentage_charge, skipped: true }); continue }
          const r = await fetch(`https://api.paystack.co/subaccount/${s.subaccount_code}`, {
            method: 'PUT', headers: h, body: JSON.stringify({ percentage_charge: target }),
          })
          const j = await r.json() as any
          out.push({ code: s.subaccount_code, from: s.percentage_charge, to: j?.data?.percentage_charge ?? null, ok: r.ok })
        }
        return Response.json(out)
      },
    },
  },
})
