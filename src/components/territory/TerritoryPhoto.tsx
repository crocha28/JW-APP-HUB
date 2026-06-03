import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon";
import type { Territory } from "@/lib/types";

export function TerritoryPhotoThumb({
  territory,
  size = "md",
  onClick,
}: {
  territory: Territory;
  size?: "sm" | "md";
  onClick?: () => void;
}) {
  const dim = size === "sm" ? "h-10 w-10" : "h-14 w-14";

  if (!territory.photoData) {
    return (
      <span
        className={`grid ${dim} shrink-0 place-items-center rounded-lg border border-dashed border-border bg-surface-2 text-muted`}
        aria-hidden="true"
      >
        <Icon name="territory" className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      </span>
    );
  }

  const img = (
    <img
      src={territory.photoData}
      alt={`Mapa do território ${territory.code}`}
      className={`${dim} shrink-0 rounded-lg border border-border object-cover`}
    />
  );

  if (!onClick) return img;

  return (
    <button
      type="button"
      onClick={onClick}
      className="shrink-0 rounded-lg ring-offset-2 transition hover:opacity-90 focus-visible:outline focus-visible:ring-2 focus-visible:ring-primary"
      title="Ver foto do território"
    >
      {img}
    </button>
  );
}

export function TerritoryPhotoModal({
  territory,
  onClose,
}: {
  territory: Territory;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (!territory.photoData) return null;

  const title = `${territory.code} — ${territory.name}`;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 flex max-h-[min(92dvh,900px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-float animate-scale-in">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="min-w-0 pr-2">
            <h2 className="truncate font-display text-lg font-bold text-ink">{title}</h2>
            {territory.photoFileName && (
              <p className="truncate text-xs text-muted">{territory.photoFileName}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-auto bg-surface-2/40 p-3">
          <img
            src={territory.photoData}
            alt={title}
            className="mx-auto max-h-[min(75dvh,720px)] w-full rounded-lg object-contain"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function TerritoryPhotoPlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-2 text-muted ${className}`}
    >
      <Icon name="territory" className="h-8 w-8 opacity-60" />
      <p className="text-sm">Sem foto do mapa</p>
    </div>
  );
}

export function TerritoryPhotoPreview({
  src,
  actions,
}: {
  src?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="space-y-2">
      {src ? (
        <img
          src={src}
          alt=""
          className="max-h-44 w-full rounded-xl border border-border object-contain bg-surface-2"
        />
      ) : (
        <TerritoryPhotoPlaceholder className="max-h-44" />
      )}
      {actions}
    </div>
  );
}
