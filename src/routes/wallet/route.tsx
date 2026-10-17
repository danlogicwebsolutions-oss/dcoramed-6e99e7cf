import { createFileRoute, redirect } from '@tanstack/react-router'
import { pageMeta } from '@/lib/page-meta'

export const Route = createFileRoute('/wallet')({
  head: () => pageMeta('Patient Wallet', 'Your D-Coramed wallet balance and verified payment history.'),
  beforeLoad: () => { throw redirect({ to: '/my-wallet', replace: true }); },
})
