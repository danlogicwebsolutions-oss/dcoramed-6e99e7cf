import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { useWorkspaceNavigation } from "@/components/workspace-navigation";

import { cn } from "@/lib/utils";

function Tabs(props: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>) {
  const navigation = useWorkspaceNavigation();
  return <TabsPrimitive.Root {...props} orientation={navigation ? "vertical" : props.orientation} />;
}

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const navigation = useWorkspaceNavigation();
  const list = <TabsPrimitive.List
    ref={ref}
    className={cn(
      navigation ? "flex h-auto w-full flex-col items-stretch gap-1 p-2 text-sidebar-foreground [&>button]:h-auto [&>button]:w-full [&>button]:justify-start [&>button]:whitespace-normal [&>button]:rounded-md [&>button]:border-transparent [&>button]:bg-transparent [&>button]:px-3 [&>button]:py-2 [&>button]:text-left [&>button]:text-xs [&>button]:text-sidebar-foreground [&>button[data-state=active]]:bg-sidebar-accent [&>button[data-state=active]]:text-sidebar-accent-foreground" : "inline-flex h-auto flex-wrap items-center justify-center gap-1.5 rounded-full bg-transparent p-1 text-muted-foreground",
      !navigation && className,
    )}
    {...props}
  />;
  if (!navigation) return list;
  if (!navigation.target) return null;
  return createPortal(<details open className="border-t border-sidebar-border/40 py-2"><summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2 text-xs font-semibold text-sidebar-foreground">Current workspace<ChevronDown className="h-4 w-4" /></summary>{list}</details>, navigation.target);
});
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap rounded-full border border-input bg-secondary px-4 py-1.5 text-sm font-semibold ring-offset-background cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const [visited, setVisited] = React.useState(false);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const element = contentRef.current;
    if (!element) return;
    const checkActive = () => {
      if (element.dataset.state === "active") setVisited(true);
    };
    checkActive();
    const observer = new MutationObserver(checkActive);
    observer.observe(element, { attributes: true, attributeFilter: ["data-state"] });
    return () => observer.disconnect();
  }, []);
  return <TabsPrimitive.Content
    {...props}
    forceMount
    ref={(element) => {
      contentRef.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    }}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=inactive]:hidden",
      className,
    )}
  >
    {visited ? children : null}
  </TabsPrimitive.Content>;
});
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { Tabs, TabsList, TabsTrigger, TabsContent };
