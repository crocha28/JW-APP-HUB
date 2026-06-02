import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { dataService } from "@/lib/dataService";
import { currentMonthKey, formatMonthNavLabel } from "@/lib/serviceReports";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/ui";
import { ServiceReportForm } from "@/components/ServiceReportForm";
import { useAsync } from "@/hooks/useAsync";

export default function ReportForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile } = useAsync(() => dataService.getCurrentUser());
  const month = currentMonthKey();
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="animate-scale-in text-center">
          <span className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-success/15 text-success">
            <Icon name="check" className="h-10 w-10" />
          </span>
          <h2 className="font-display text-2xl font-bold text-ink">Relatório enviado!</h2>
          <p className="text-muted">Obrigado pelo teu relato.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Relatório de Serviço"
        subtitle={formatMonthNavLabel(month)}
        icon="report"
      />

      <ServiceReportForm
        monthLabel={formatMonthNavLabel(month)}
        submitLabel="Submeter relatório"
        onSubmit={async (values) => {
          await dataService.submitReport({
            publisherId: profile?.id ?? "p1",
            publisherName: user?.name ?? profile?.name ?? "Publicador",
            group: profile?.group ?? "Sem grupo",
            month,
            monthLabel: formatMonthNavLabel(month),
            ...values,
          });
          setDone(true);
          setTimeout(() => navigate("/servico"), 1200);
        }}
      />
    </div>
  );
}
