import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { findTest, formatResultReport, type Analyte } from "@/lib/lab-catalog";
import { ClipboardList } from "lucide-react";

/**
 * Structured result capture: for every requested test the scientist fills the
 * catalogue analytes (typed value or a picked option) and the dialog renders a
 * clean printable report body back into the notes field.
 */
export function ResultEntry({
  tests,
  onGenerate,
  triggerLabel = "Enter structured result",
}: {
  tests: string[];
  onGenerate: (report: string) => void;
  triggerLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, string>>({});
  const [comment, setComment] = useState("");

  const blocks = useMemo(
    () =>
      tests.map((label) => {
        const found = findTest(label);
        const analytes: Analyte[] = found?.analytes?.length ? found.analytes : [{ name: label }];
        return { test: found?.name ?? label, analytes };
      }),
    [tests],
  );

  function key(test: string, analyte: string) {
    return `${test}::${analyte}`;
  }

  function apply() {
    const report = formatResultReport(
      blocks.map((b) => ({
        test: b.test,
        rows: b.analytes.map((a) => ({
          analyte: a,
          value: values[key(b.test, a.name)] ?? "",
          flag: flags[key(b.test, a.name)],
        })),
      })),
      comment,
    );
    if (!report.trim()) return;
    onGenerate(report);
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" size="sm" variant="outline" disabled={tests.length === 0}>
          <ClipboardList className="mr-2 h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Result sheet</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[55vh] pr-3">
          <div className="space-y-5">
            {blocks.map((b) => (
              <div key={b.test} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{b.test}</p>
                <div className="space-y-2">
                  {b.analytes.map((a) => {
                    const k = key(b.test, a.name);
                    return (
                      <div key={k} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_9rem]">
                        <div className="space-y-1">
                          <Label className="text-sm">{a.name}</Label>
                          {a.range ? (
                            <p className="text-xs text-muted-foreground">
                              Normal {a.range}
                              {a.unit ? ` ${a.unit}` : ""}
                            </p>
                          ) : null}
                        </div>
                        {a.options?.length ? (
                          <Select value={values[k] ?? ""} onValueChange={(v) => setValues({ ...values, [k]: v })}>
                            <SelectTrigger className="w-48"><SelectValue placeholder="Select" /></SelectTrigger>
                            <SelectContent>
                              {a.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input
                            className="w-48"
                            placeholder={a.unit ? `Value (${a.unit})` : "Value"}
                            value={values[k] ?? ""}
                            onChange={(e) => setValues({ ...values, [k]: e.target.value })}
                          />
                        )}
                        <Select value={flags[k] ?? "Normal"} onValueChange={(v) => setFlags({ ...flags, [k]: v })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Normal">Normal</SelectItem>
                            <SelectItem value="High">High</SelectItem>
                            <SelectItem value="Low">Low</SelectItem>
                            <SelectItem value="Abnormal">Abnormal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="space-y-1">
          <Label className="text-xs">Comment / impression</Label>
          <Textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
        <DialogFooter>
          <Button size="sm" onClick={apply}>Insert into report</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
