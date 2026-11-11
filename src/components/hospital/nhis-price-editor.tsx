import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Save, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { parseHospitalPrice } from "@/lib/hospital-admin-settings";

type Price = { id: string; code: string; service_name: string; category: string; nhis_price: number; private_price: number; is_nhis_covered: boolean; requires_approval: boolean };
const categories = ["consultation", "lab", "radiology", "pharmacy", "procedure", "oxygen", "other"];

export function NhisPriceEditor({ hospitalId, onSaved }: { hospitalId: string; onSaved?: () => Promise<void> }) {
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState("lab");
  const [nhis, setNhis] = useState("");
  const [privatePrice, setPrivate] = useState("");
  const [covered, setCovered] = useState(true);
  const [adding, setAdding] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    const result = await supabase.from("hospital_nhis_price_list").select("id, code, service_name, category, nhis_price, private_price, is_nhis_covered, requires_approval").eq("hospital_id", hospitalId).order("service_name");
    setError(!!result.error);
    if (!result.error) setPrices(result.data ?? []);
    setLoading(false);
  }, [hospitalId]);
  useEffect(() => { void load(); }, [load]);
  async function saved() { await load(); await onSaved?.(); }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    const nhisAmount = parseHospitalPrice(nhis); const privateAmount = parseHospitalPrice(privatePrice);
    if (!code.trim() || !name.trim() || nhisAmount === null || privateAmount === null) return toast.error("Enter a tariff code, service name and valid prices with up to two decimal places");
    setAdding(true);
    const { error } = await supabase.from("hospital_nhis_price_list").insert({ hospital_id: hospitalId, code: code.trim().toUpperCase(), service_name: name.trim(), category, nhis_price: nhisAmount, private_price: privateAmount, is_nhis_covered: covered, requires_approval: false });
    setAdding(false);
    if (error) return toast.error(error.message);
    toast.success("Hospital service price added"); setCode(""); setName(""); setNhis(""); setPrivate(""); await saved();
  }
  const visible = prices.filter((p) => `${p.service_name} ${p.category}`.toLowerCase().includes(search.toLowerCase()));
  return <section className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">NHIS & private price list</h2><Badge variant="outline">{prices.length} services · {prices.filter((p) => p.requires_approval).length} awaiting approval</Badge></header>
    <form onSubmit={add} className="grid items-end gap-3 border-b pb-5 sm:grid-cols-2 lg:grid-cols-3">
      <div className="space-y-2"><Label htmlFor="tariff-code">Tariff code</Label><Input id="tariff-code" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="LAB-001" /></div>
      <div className="space-y-2"><Label htmlFor="tariff-name">Service name</Label><Input id="tariff-name" required value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="tariff-category">Category</Label><Select value={category} onValueChange={setCategory}><SelectTrigger id="tariff-category"><SelectValue /></SelectTrigger><SelectContent>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label htmlFor="tariff-nhis">NHIS price (₦)</Label><Input id="tariff-nhis" required inputMode="decimal" value={nhis} onChange={(e) => setNhis(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="tariff-private">Private price (₦)</Label><Input id="tariff-private" required inputMode="decimal" value={privatePrice} onChange={(e) => setPrivate(e.target.value)} /></div>
      <Label className="flex min-h-10 items-center gap-2"><Checkbox checked={covered} onCheckedChange={(v) => setCovered(v === true)} />NHIS covered</Label>
      <Button type="submit" disabled={adding}><Plus className="h-4 w-4" />{adding ? "Saving…" : "Add service"}</Button>
    </form>
    <Input aria-label="Search service prices" placeholder="Search service or category" value={search} onChange={(e) => setSearch(e.target.value)} />
    {error ? <div role="alert" className="flex items-center gap-3"><p>Could not load hospital prices.</p><Button variant="outline" onClick={() => void load()}><RefreshCw className="h-4 w-4" />Retry</Button></div> : loading ? <p className="text-muted-foreground">Loading prices…</p> : <Table><TableHeader><TableRow><TableHead>Service</TableHead><TableHead>NHIS (₦)</TableHead><TableHead>Private (₦)</TableHead><TableHead>NHIS covered</TableHead><TableHead>Approval</TableHead></TableRow></TableHeader><TableBody>{visible.map((p) => <PriceRow key={`${hospitalId}-${p.id}-${p.nhis_price}-${p.private_price}-${p.is_nhis_covered}-${p.requires_approval}`} price={p} hospitalId={hospitalId} onSaved={saved} />)}{!visible.length && <TableRow><TableCell colSpan={5}>No services found.</TableCell></TableRow>}</TableBody></Table>}
  </section>;
}

function PriceRow({ price, hospitalId, onSaved }: { price: Price; hospitalId: string; onSaved: () => Promise<void> }) {
  const [nhis, setNhis] = useState(String(price.nhis_price)); const [privatePrice, setPrivate] = useState(String(price.private_price)); const [covered, setCovered] = useState(price.is_nhis_covered); const [busy, setBusy] = useState(false);
  async function save() {
    const nhisAmount = parseHospitalPrice(nhis); const privateAmount = parseHospitalPrice(privatePrice);
    if (nhisAmount === null || privateAmount === null) return toast.error("Enter valid prices with up to two decimal places");
    setBusy(true);
    const { data, error } = await supabase.from("hospital_nhis_price_list").update({ nhis_price: nhisAmount, private_price: privateAmount, is_nhis_covered: covered, requires_approval: false }).eq("id", price.id).eq("hospital_id", hospitalId).select("id").maybeSingle();
    setBusy(false);
    if (error || !data) return toast.error(error?.message ?? "Price was not saved. Reload and try again.");
    toast.success("Hospital price saved and approved"); await onSaved();
  }
  return <TableRow><TableCell><p className="font-medium">{price.service_name}</p><p className="text-xs capitalize text-muted-foreground">{price.code} · {price.category}</p>{price.requires_approval && <Badge variant="outline">Suggested · approval required</Badge>}</TableCell><TableCell><Input className="w-28" inputMode="decimal" aria-label={`${price.service_name} NHIS price`} value={nhis} onChange={(e) => setNhis(e.target.value)} disabled={busy} /></TableCell><TableCell><Input className="w-28" inputMode="decimal" aria-label={`${price.service_name} private price`} value={privatePrice} onChange={(e) => setPrivate(e.target.value)} disabled={busy} /></TableCell><TableCell><Checkbox aria-label={`${price.service_name} NHIS covered`} checked={covered} onCheckedChange={(v) => setCovered(v === true)} disabled={busy} /></TableCell><TableCell><Button size="sm" variant="outline" onClick={() => void save()} disabled={busy}><Save className="h-4 w-4" />{busy ? "Saving…" : price.requires_approval ? "Approve" : "Save"}</Button></TableCell></TableRow>;
}