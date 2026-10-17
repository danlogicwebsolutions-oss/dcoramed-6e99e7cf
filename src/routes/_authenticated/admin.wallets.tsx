import { createFileRoute } from "@tanstack/react-router";
import { AdminWalletOverview } from "@/components/admin-wallet-overview";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_authenticated/admin/wallets")({ head: () => pageMeta("Patient Wallets", "Read-only patient wallet balances and transaction ledger."), component: AdminWalletsPage });
function AdminWalletsPage() { return <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6"><h1 className="text-2xl font-bold">Patient wallets</h1><AdminWalletOverview /></div>; }
