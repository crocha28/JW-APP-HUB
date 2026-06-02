import type { ReactNode, SelectHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";

export function FieldSelect({
  className = "",
  inputSize = "md",
  warn = false,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  inputSize?: "xs" | "sm" | "md";
  warn?: boolean;
}) {
  const sizeClass =
    inputSize === "xs"
      ? "field-select--xs"
      : inputSize === "sm"
        ? "field-select--sm"
        : "";
  const classes = [
    "field-select",
    sizeClass,
    warn ? "field-select--warn" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="field-select-wrap">
      <select {...props} className={classes}>
        {children}
      </select>
      <span
        className="pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted"
        aria-hidden
      >
        <Icon name="chevron" className="h-4 w-4 rotate-90" />
      </span>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
}) {
  return (
    <header className="mb-5 animate-fade-up">
      <div className="flex items-center gap-3">
        {icon && (
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft text-primary">
            <Icon name={icon} className="h-6 w-6" />
          </span>
        )}
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
          {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
    </header>
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-2 mt-6 flex items-end justify-between">
      <h2 className="font-display text-lg font-semibold text-ink">{children}</h2>
      {action}
    </div>
  );
}

export function EmptyState({
  icon = "sparkles",
  title,
  hint,
}: {
  icon?: IconName;
  title: string;
  hint?: string;
}) {
  return (
    <div className="card flex flex-col items-center gap-2 p-8 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-surface-2 text-muted">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <p className="font-display text-lg text-ink">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Spinner({ label = "A carregar…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-muted" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary" />
      <span className="text-sm">{label}</span>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "accent" | "success" | "warning" | "danger";
}) {
  const tones: Record<string, string> = {
    neutral: "bg-surface-2 text-muted",
    primary: "bg-primary-soft text-primary",
    accent: "bg-accent-soft text-accent",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
  };
  return <span className={`chip ${tones[tone]}`}>{children}</span>;
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
    >
      {message}
    </div>
  );
}
