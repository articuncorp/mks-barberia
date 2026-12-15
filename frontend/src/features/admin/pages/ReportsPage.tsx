import {
  formatoMXN,
  gananciaNegocio,
  nombrePeriodo,
  type FilaReporteBarbero,
  type FilaReporteMetodo,
  type FilaReporteServicio,
  type Periodo,
  type ReporteDueno,
} from "@mks/shared";
import { useState } from "react";
import { NOMBRE_METODO_PAGO } from "@/features/pos/nombres";
import { Button } from "@/shared/components/Button";
import { DataTable, type Column } from "@/shared/components/DataTable";
import { Skeleton } from "@/shared/components/Skeleton";
import { cn } from "@/shared/lib/cn";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { PeriodFilter } from "../components/PeriodFilter";
import { ProtectedSection } from "../components/ProtectedSection";
import { useOwnerReport } from "../hooks/useReports";
import { ExportModal, type FormatoExportacion } from "../modals/ExportModal";

export function ReportsPage() {
  return (
    <ProtectedSection>
      <Reports />
    </ProtectedSection>
  );
}

function Reports() {
  const [periodo, setPeriodo] = useState<Periodo>({ tipo: "semana" });
  const [exportando, setExportando] = useState<FormatoExportacion | null>(null);
  const reporte = useOwnerReport(periodo);

  return (
    <div className="mks-screen-transition flex flex-col gap-2">
      <PageHeader
        area="Reportes"
        title="Reportes y dinero"
        description="Zona horaria: Cancún"
        actions={
          <>
            <Button variant="secondary" size="xs" onClick={() => setExportando("excel")}>
              Exportar Excel
            </Button>
            <Button variant="secondary" size="xs" onClick={() => setExportando("pdf")}>
              Exportar PDF
            </Button>
          </>
        }
      />

      <PeriodFilter value={periodo} onChange={setPeriodo} />

      <p className="flex gap-1 text-xs font-semibold">
        <span className="text-zinc-600">Periodo:</span>
        {nombrePeriodo(periodo)}
      </p>

      {reporte.isPending ? (
        <ReportSkeleton />
      ) : reporte.isError ? (
        <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
          <p className="font-semibold">No se pudo cargar el reporte. Revisa el internet.</p>
          <Button onClick={() => reporte.refetch()}>Reintentar</Button>
        </div>
      ) : (
        // Mientras llega el periodo nuevo se ven los números anteriores, un poco apagados.
        <div aria-busy={reporte.isPlaceholderData} className={cn("transition-opacity", reporte.isPlaceholderData && "opacity-60")}>
          <ReportData reporte={reporte.data} />
        </div>
      )}

      {exportando && (
        <ExportModal formato={exportando} periodo={nombrePeriodo(periodo)} onClose={() => setExportando(null)} />
      )}
    </div>
  );
}

function ReportData({ reporte }: { reporte: ReporteDueno }) {
  if (reporte.porBarbero.length === 0) {
    return (
      <p className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm font-medium text-zinc-600">
        No hay ventas en este periodo.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <section aria-label="Totales del periodo" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <ReportKpi title="Total cobrado" value={reporte.cobradoCentavos} detail="Servicios y paquetes" />
        <ReportKpi title="Comisiones a barberos" value={reporte.comisionesCentavos} detail="Incluye reparto de promos" />
        <ReportKpi
          title="Ganancia del negocio"
          value={gananciaNegocio(reporte)}
          detail="Cobrado menos comisiones"
          highlighted
        />
        <ReportKpi title="Propinas (aparte)" value={reporte.propinasCentavos} detail="No incluidas en el cobro" />
      </section>

      <Panel title="Desglose por barbero" note="La comisión incluye el reparto de Jueves de Amigos.">
        <DataTable label="Desglose por barbero" columns={COLUMNAS_BARBERO} rows={reporte.porBarbero} rowKey={(fila) => fila.barberoId} />
      </Panel>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Panel title="Métodos de pago">
          <DataTable
            label="Métodos de pago"
            columns={columnasMetodo(reporte.cobradoCentavos)}
            rows={reporte.porMetodo}
            rowKey={(fila) => fila.metodo}
          />
        </Panel>
        <Panel title="Servicios y paquetes más vendidos">
          <DataTable
            label="Servicios y paquetes más vendidos"
            columns={COLUMNAS_SERVICIO}
            rows={reporte.masVendidos}
            rowKey={(fila) => fila.itemId}
          />
        </Panel>
      </div>
    </div>
  );
}

const COLUMNAS_BARBERO: Column<FilaReporteBarbero>[] = [
  { header: "Barbero", strong: true, cell: (fila) => (fila.esDueno ? `${fila.nombre} (Dueño)` : fila.nombre), className: "w-[22%]" },
  { header: "Servicios", cell: (fila) => fila.servicios },
  { header: "Total cobrado", cell: (fila) => formatoMXN(fila.cobradoCentavos) },
  { header: "Comisión generada", cell: (fila) => formatoMXN(fila.comisionCentavos) },
  { header: "Propinas aparte", cell: (fila) => formatoMXN(fila.propinasCentavos) },
];

function columnasMetodo(totalCentavos: number): Column<FilaReporteMetodo>[] {
  return [
    { header: "Método", strong: true, cell: (fila) => NOMBRE_METODO_PAGO[fila.metodo], className: "w-[45%]" },
    { header: "Monto", cell: (fila) => formatoMXN(fila.cobradoCentavos) },
    {
      header: "%",
      cell: (fila) => (totalCentavos === 0 ? "0%" : `${Math.round((fila.cobradoCentavos / totalCentavos) * 100)}%`),
    },
  ];
}

const COLUMNAS_SERVICIO: Column<FilaReporteServicio>[] = [
  { header: "Servicio o paquete", strong: true, cell: (fila) => fila.nombre, className: "w-[70%]" },
  { header: "Ventas", cell: (fila) => fila.ventas },
];

interface ReportKpiProps {
  title: string;
  value: number;
  detail: string;
  /** La ganancia va en negro, como en Figma. */
  highlighted?: boolean;
}

function ReportKpi({ title, value, detail, highlighted }: ReportKpiProps) {
  return (
    <div
      className={cn(
        "flex min-h-[100px] min-w-0 flex-col gap-2 rounded-xl border p-4",
        highlighted ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white",
      )}
    >
      <p className={cn("text-[13px] font-semibold", highlighted ? "text-white" : "text-zinc-600")}>{title}</p>
      <p className="text-[28px] leading-none font-bold">{formatoMXN(value)}</p>
      <p className={cn("text-[11px] font-medium", highlighted ? "text-zinc-300" : "text-zinc-600")}>{detail}</p>
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div role="status" aria-label="Cargando el reporte" className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex h-[100px] flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4">
            <Skeleton className="h-4 w-[60%]" />
            <Skeleton className="h-7 w-[50%]" />
            <Skeleton className="h-3 w-[45%]" />
          </div>
        ))}
      </div>
      <Skeleton className="h-[180px] w-full rounded-xl" />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Skeleton className="h-[160px] rounded-xl" />
        <Skeleton className="h-[160px] rounded-xl" />
      </div>
    </div>
  );
}
