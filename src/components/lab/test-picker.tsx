import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LAB_CATEGORIES } from "@/lib/lab-catalog";
import { ListChecks } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { matchingClinicalServices } from "@/lib/clinical-service-search";

/**
 * Categorised picker for laboratory and imaging requests.
 * Doctors tick the exact investigations instead of typing free text.
 */
export function TestPicker({
  kind,
  selected,
  onChange,
  triggerLabel = "Choose tests",
  hospitalId,
  inline = false,
}: {
  kind?: "lab" | "radiology";
  selected: string[];
  onChange: (tests: string[]) => void;
  triggerLabel?: string;
  hospitalId?: string;
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<string[]>(selected);
  const [hospitalTests, setHospitalTests] = useState<{ id: string; name: string; price: number }[]>([]);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    if (!hospitalId) return;
    let cancelled = false;
    setHospitalTests([]);
    setLoadError(false);
    void supabase.from("hospital_catalog_items")
      .select("id, custom_name, price, master_medical_items(name)").eq("hospital_id", hospitalId)
      .eq("category", kind === "radiology" ? "IMAGING" : "LAB").eq("is_active", true).order("created_at")
      .then(({ data, error }) => {
        if (cancelled) return;
        setLoadError(Boolean(error));
        setHospitalTests((data ?? []).flatMap((item) => {
          const name = item.custom_name ?? item.master_medical_items?.name;
          return name ? [{ id: item.id, name, price: item.price }] : [];
        }));
      });
    return () => { cancelled = true; };
  }, [hospitalId, kind]);

  const categories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (hospitalId) return [{ id: "hospital", name: kind === "radiology" ? "Hospital imaging" : "Hospital laboratory", tests: hospitalTests.filter((test) => !q || test.name.toLowerCase().includes(q)) }].filter((c) => c.tests.length > 0);
    return LAB_CATEGORIES.filter((c) => !kind || c.kind === kind)
      .map((c) => ({ ...c, tests: c.tests.filter((t) => !q || t.name.toLowerCase().includes(q)) }))
      .filter((c) => c.tests.length > 0);
  }, [kind, query, hospitalId, hospitalTests]);

  function toggle(name: string) {
    setDraft((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }

  if (inline) {
    const services: { id: string; name: string }[] = hospitalId ? hospitalTests : LAB_CATEGORIES
      .filter((category) => !kind || category.kind === kind).flatMap((category) => category.tests);
    const matches = matchingClinicalServices(services, query);
    const addService = (name: string) => {
      if (!selected.includes(name)) onChange([...selected, name]);
      setQuery("");
    };
    return <div className="min-w-0 flex-1 space-y-2">
      <Input aria-label={kind === "radiology" ? "Search radiology services" : "Search laboratory services"}
        placeholder={kind === "radiology" ? "Search imaging (3 letters)" : "Search laboratory tests (3 letters)"}
        value={query} onChange={(event) => setQuery(event.target.value)} />
      {query.trim().length >= 3 ? <div className="max-h-52 overflow-y-auto rounded-md border" role="listbox" aria-label="Matching services">
        {matches.map((service) => <Button key={service.id} type="button" variant="ghost" role="option"
          aria-selected={selected.includes(service.name)} className="h-auto w-full justify-start whitespace-normal text-left"
          onClick={() => addService(service.name)}>{service.name}</Button>)}
        {!matches.length ? <p className="p-3 text-sm text-muted-foreground">{loadError ? "Could not load hospital services." : "No matching service."}</p> : null}
      </div> : null}
      <Select value="" onValueChange={addService}>
        <SelectTrigger aria-label={kind === "radiology" ? "Radiology services" : "Laboratory services"}><SelectValue placeholder="Select service" /></SelectTrigger>
        <SelectContent>{services.map((service) => <SelectItem key={service.id} value={service.name}>{service.name}</SelectItem>)}</SelectContent>
      </Select>
      {selected.length ? <div className="flex flex-wrap gap-1">{selected.map((name) => <Button key={name} type="button" size="sm" variant="secondary" className="h-auto max-w-full whitespace-normal text-left" aria-label={`Remove ${name}`} onClick={() => onChange(selected.filter((item) => item !== name))}>{name} ×</Button>)}</div> : null}
    </div>;
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) setDraft(selected);
        setOpen(o);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <ListChecks className="mr-2 h-4 w-4" />
          {triggerLabel}
          {selected.length > 0 ? <Badge className="ml-2" variant="secondary">{selected.length}</Badge> : null}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Select investigations</DialogTitle>
        </DialogHeader>
        <Input placeholder="Search a test, e.g. FBC, Widal, Obstetric scan" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ScrollArea className="h-[55vh] pr-3">
          <div className="space-y-5">
            {categories.map((c) => (
              <div key={c.id}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{c.name}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {c.tests.map((t) => (
                    <label key={t.id} className="flex cursor-pointer items-start gap-2 rounded-md border p-2 text-sm hover:bg-muted/50">
                      <Checkbox checked={draft.includes(t.name)} onCheckedChange={() => toggle(t.name)} />
                      <span>{t.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {categories.length === 0 ? <p className="text-sm text-muted-foreground">{loadError ? "Could not load hospital tests. Reopen this page to retry." : "No test matches that search."}</p> : null}
          </div>
        </ScrollArea>
        <DialogFooter className="gap-2 sm:justify-between">
          <span className="text-sm text-muted-foreground">{draft.length} selected</span>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDraft([])}>Clear</Button>
            <Button size="sm" onClick={() => { onChange(draft); setOpen(false); }}>Add to request</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
