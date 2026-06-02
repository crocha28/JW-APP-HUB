import type { AdminPublisher, PublisherStatus } from "@/admin/adminTypes";
import type { FieldServiceReport, ServiceGroup } from "./types";

export interface PublisherReportRow {
  publisher: AdminPublisher;
  report: FieldServiceReport | null;
}

export interface ServiceGroupReportSection {
  groupName: string;
  overseer?: string;
  assistant?: string;
  rows: PublisherReportRow[];
}

const NO_GROUP = "Sem grupo";

function sortPublishers(a: AdminPublisher, b: AdminPublisher): number {
  return a.name.localeCompare(b.name, "pt");
}

/** Publicadores no relatório mensal (exclui inativos sem submissão). */
export function publishersForMonthlyRoster(publishers: AdminPublisher[]): AdminPublisher[] {
  return publishers.filter((p) => p.status !== "inactive");
}

export function isPioneerPublisher(status: PublisherStatus): boolean {
  return status === "regular_pioneer" || status === "auxiliary_pioneer";
}

export function buildReportsByGroup(
  publishers: AdminPublisher[],
  reports: FieldServiceReport[],
  month: string,
  serviceGroups: ServiceGroup[] = [],
): ServiceGroupReportSection[] {
  const reportByPublisher = new Map(
    reports.filter((r) => r.month === month).map((r) => [r.publisherId, r]),
  );

  const roster = publishersForMonthlyRoster(publishers);
  const groupMeta = new Map(serviceGroups.map((g) => [g.name, g]));
  const buckets = new Map<string, PublisherReportRow[]>();

  for (const publisher of roster) {
    const groupName = publisher.group?.trim() || NO_GROUP;
    const row: PublisherReportRow = {
      publisher,
      report: reportByPublisher.get(publisher.id) ?? null,
    };
    const list = buckets.get(groupName) ?? [];
    list.push(row);
    buckets.set(groupName, list);
  }

  const groupOrder = serviceGroups.map((g) => g.name);
  const names = [...buckets.keys()].sort((a, b) => {
    const ia = groupOrder.indexOf(a);
    const ib = groupOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    if (a === NO_GROUP) return 1;
    if (b === NO_GROUP) return -1;
    return a.localeCompare(b, "pt");
  });

  return names.map((groupName) => {
    const meta = groupMeta.get(groupName);
    const rows = (buckets.get(groupName) ?? []).sort((a, b) =>
      sortPublishers(a.publisher, b.publisher),
    );
    return {
      groupName,
      overseer: meta?.overseer,
      assistant: meta?.assistant,
      rows,
    };
  });
}

export function currentMonthKey(): string {
  const now = new Date();
  return monthKeyFromDate(now);
}

export function monthKeyFromDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function parseMonthKey(monthKey: string): Date {
  const [y, m] = monthKey.split("-").map(Number);
  return new Date(y, m - 1, 1);
}

export function addMonths(monthKey: string, delta: number): string {
  const d = parseMonthKey(monthKey);
  d.setMonth(d.getMonth() + delta);
  return monthKeyFromDate(d);
}

const monthLongFmt = new Intl.DateTimeFormat("pt-PT", { month: "long", year: "numeric" });

/** Ex.: "Junho 2026" */
export function formatMonthNavLabel(monthKey: string): string {
  const label = monthLongFmt.format(parseMonthKey(monthKey));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Ex.: "Este mês", "Mês passado", "Próximo mês". */
export function formatMonthNavContext(monthKey: string): string {
  const current = parseMonthKey(currentMonthKey());
  const target = parseMonthKey(monthKey);
  const diff =
    (target.getFullYear() - current.getFullYear()) * 12 +
    (target.getMonth() - current.getMonth());

  if (diff === 0) return "Este mês";
  if (diff === -1) return "Mês passado";
  if (diff === 1) return "Próximo mês";
  if (diff < -1) return `${-diff} meses atrás`;
  return `Daqui a ${diff} meses`;
}
