import { useState, type FormEvent } from "react";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { formatShort } from "@/lib/format";
import type { LiteratureStatus } from "@/lib/types";

const statusChip: Record<
  LiteratureStatus,
  { label: string; tone: "warning" | "primary" | "success" }
> = {
  pedido: { label: "Pedido", tone: "warning" },
  preparado: { label: "Preparado", tone: "primary" },
  entregue: { label: "Entregue", tone: "success" },
};

export default function Literature() {
  const { data, loading, setData } = useAsync(() => dataService.getLiterature());
  const [open, setOpen] = useState(false);
  const [item, setItem] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [language, setLanguage] = useState("Português");
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!item.trim()) return;
    setSaving(true);
    const updated = await dataService.requestLiterature({
      item: item.trim(),
      quantity: Number(quantity) || 1,
      language,
    });
    setData(updated);
    setItem("");
    setQuantity("1");
    setSaving(false);
    setOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Pedidos de Literatura"
        subtitle="Solicita itens ao servo de literatura"
        icon="literature"
      />

      {!open ? (
        <button onClick={() => setOpen(true)} className="btn-primary mb-4 w-full">
          <Icon name="plus" className="h-5 w-5" />
          Novo pedido
        </button>
      ) : (
        <form onSubmit={submit} className="card mb-4 space-y-3 p-4">
          <div>
            <label htmlFor="item" className="field-label">
              Item
            </label>
            <input
              id="item"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              placeholder="ex.: Bíblia (capa dura)"
              className="field-input"
              required
              autoFocus
            />
          </div>
          <div className="flex gap-3">
            <div className="w-24">
              <label htmlFor="qty" className="field-label">
                Quantidade
              </label>
              <input
                id="qty"
                type="number"
                inputMode="numeric"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="field-input"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="lang" className="field-label">
                Idioma
              </label>
              <input
                id="lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="field-input"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-ghost flex-1"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? "A enviar…" : "Enviar pedido"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner />
      ) : (data?.length ?? 0) === 0 ? (
        <EmptyState icon="literature" title="Sem pedidos" hint="Cria o teu primeiro pedido." />
      ) : (
        <ul className="space-y-2">
          {data!.map((l) => {
            const s = statusChip[l.status];
            return (
              <li key={l.id} className="card flex items-center gap-3 p-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon name="literature" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{l.item}</p>
                  <p className="text-sm text-muted">
                    {l.quantity} un. · {l.language} · {formatShort(l.requestedAt)}
                  </p>
                </div>
                <Chip tone={s.tone}>{s.label}</Chip>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
