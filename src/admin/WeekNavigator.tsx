import { Icon } from "@/components/Icon";
import { formatWeekNavContext, formatWeekNavRange } from "@/lib/weeklyAssignments";

export function WeekNavigator({
  start,
  onPrev,
  onNext,
}: {
  start: Date;
  onPrev: () => void;
  onNext: () => void;
}) {
  const range = formatWeekNavRange(start);
  const context = formatWeekNavContext(start);

  return (
    <div className="flex items-center justify-between border-b border-border py-3">
      <button
        type="button"
        onClick={onPrev}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-primary transition hover:bg-primary/10"
        aria-label="Semana anterior"
      >
        <Icon name="chevron" className="h-5 w-5 rotate-180" />
      </button>
      <p className="text-center text-sm font-semibold text-primary">
        {range}
        <span className="font-normal text-muted"> · {context}</span>
      </p>
      <button
        type="button"
        onClick={onNext}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-primary transition hover:bg-primary/10"
        aria-label="Semana seguinte"
      >
        <Icon name="chevron" className="h-5 w-5" />
      </button>
    </div>
  );
}
