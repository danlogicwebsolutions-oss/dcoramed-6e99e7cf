import { Accessibility } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAccessibility } from "@/hooks/use-accessibility";
import { Button } from "@/components/ui/button";

export function AccessibilityToggle() {
  const { highContrast, reducedMotion, setHighContrast, setReducedMotion } = useAccessibility();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Accessibility options" className="rounded-full">
          <Accessibility className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 glass-panel">
        <div className="space-y-4">
          <div>
            <div className="text-sm font-semibold text-primary">Accessibility</div>
            <p className="text-xs text-muted-foreground mt-0.5">Preferences are saved on this device.</p>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="a11y-hc" className="text-sm">High contrast</Label>
            <Switch id="a11y-hc" checked={highContrast} onCheckedChange={setHighContrast} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="a11y-rm" className="text-sm">Reduce motion</Label>
            <Switch id="a11y-rm" checked={reducedMotion} onCheckedChange={setReducedMotion} />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}