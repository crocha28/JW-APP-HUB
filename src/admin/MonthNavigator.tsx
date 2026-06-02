import { Icon } from "@/components/Icon";
import { formatMonthNavContext, formatMonthNavLabel } from "@/lib/serviceReports";

export function MonthNavigator({
  month,
  onPrev,
  onNext,
}: {
  month: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  const label = formatMonthNavLabel(month);
  const context = formatMonthNavContext(month);

  return (
    <div className="flex items-center justify-between border-b border-border py-3">
      <button
        type="button"
        onClick={onPrev}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-primary transition hover:bg-primary/10"
        aria-label="Mês anterior"
      >
        <Icon name="chevron" className="h-5 w-5 rotate-180" />
      </button>
      <p className="text-center text-sm font-semibold text-primary">
        {label}
        <span className="font-normal text-muted"> · {context}</span>
      </p>
      <button
        type="button"
        onClick={onNext}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-primary transition hover:bg-primary/10"
        aria-label="Mês seguinte"
      >
        <Icon name="chevron" className="h-5 w-5" />
      </button>
    </div>
  );
}
