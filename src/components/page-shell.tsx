import type { ReactNode, ComponentType } from "react";

export function PageShell({
  icon: Icon,
  title,
  eyebrow,
  description,
  actions,
  children,
}: {
  icon?: ComponentType<{ className?: string }>;
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      <div className="glass-panel rounded-2xl p-4 sm:p-6 flex flex-col md:flex-row md:items-center gap-4">
        {Icon && (
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground grid place-items-center shadow-clinical shrink-0">
            <Icon className="h-6 w-6" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {eyebrow && (
            <div className="text-[11px] uppercase tracking-[0.25em] text-accent font-semibold mb-1">{eyebrow}</div>
          )}
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold gradient-text break-words">{title}</h1>
          {description && <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{description}</p>}
        </div>
        {actions && <div className="shrink-0 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  hint,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  hint?: string;
}) {
  return (
    <div className="glass-panel rounded-2xl p-6 sm:p-10 text-center">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary grid place-items-center mb-4">
        <Icon className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold text-primary">{title}</h2>
      <p className="text-sm text-muted-foreground mt-1 max-w-md mx-auto">{description}</p>
      {hint && <p className="text-[11px] uppercase tracking-widest text-accent font-semibold mt-4">{hint}</p>}
    </div>
  );
}