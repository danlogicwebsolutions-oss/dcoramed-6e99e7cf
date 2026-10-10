import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Keyboard, List } from "lucide-react";

export type PresetItem = { value: string; label: string };

const CUSTOM = "__custom__";

type Props = {
  items: PresetItem[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  inputMode?: "decimal" | "numeric" | "text";
  className?: string;
};

/** Dropdown of preset values that also allows free-typing a custom value. */
export function SelectOrCustom({ items, value, onChange, placeholder, ariaLabel, inputMode = "text", className }: Props) {
  const presetValues = items.map((i) => i.value);
  const [override, setOverride] = useState<boolean | null>(null);
  const manual = override ?? (Boolean(value) && !presetValues.includes(value));

  if (manual) {
    return (
      <div className={`flex min-w-0 gap-1 ${className ?? ""}`}>
        <Input
          aria-label={`${ariaLabel} (custom)`}
          inputMode={inputMode}
          value={value}
          placeholder="Custom value"
          className="min-w-0 flex-1"
          onChange={(e) => onChange(e.target.value)}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 px-2"
          aria-label={`Choose ${ariaLabel} from the list instead`}
          onClick={() => {
            setOverride(false);
            if (!presetValues.includes(value)) onChange("");
          }}
        >
          <List className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex min-w-0 gap-1 ${className ?? ""}`}>
      <Select
        value={presetValues.includes(value) ? value : ""}
        onValueChange={(v) => {
          if (v === CUSTOM) {
            setOverride(true);
            onChange("");
            return;
          }
          setOverride(null);
          onChange(v);
        }}
      >
        <SelectTrigger aria-label={ariaLabel} className="min-w-0 flex-1">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((i) => (
            <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
          ))}
          <SelectItem value={CUSTOM}>Custom…</SelectItem>
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="shrink-0 px-2"
        aria-label={`Type a custom ${ariaLabel}`}
        onClick={() => setOverride(true)}
      >
        <Keyboard className="h-4 w-4" />
      </Button>
    </div>
  );
}
