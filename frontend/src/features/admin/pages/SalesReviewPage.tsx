import {
  estaPorRevisar,
  formatoMXN,
  nombrePeriodo,
  resumenVenta,
  type Periodo,
  type VentaRegistrada,
} from "@mks/shared";
import { useState } from "react";
import { NOMBRE_METODO_PAGO } from "@/features/pos/nombres";
import { Button } from "@/shared/components/Button";
import { DataTable, type Column } from "@/shared/components/DataTable";
import { SelectField } from "@/shared/components/SelectField";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { cn } from "@/shared/lib/cn";
import { PageHeader } from "../components/PageHeader";
import { Panel } from "../components/Panel";
import { PeriodFilter } from "../components/PeriodFilter";
import { ProtectedSection } from "../components/ProtectedSection";
import { useStaff } from "../hooks/useBarbers";
import { useSales, useSalesToReview } from "../hooks/useSalesReview";
import { AssignRuleModal } from "../modals/AssignRuleModal";
import { VoidSaleModal } from "../modals/VoidSaleModal";
import { fechaHoraVenta, nombrePersona } from "../ventas";

type Pestana = "revisar" | "todas" | "anuladas";
type Dialogo = { tipo: "revisar"; venta: VentaRegistrada } | { tipo: "anular"; venta: VentaRegistrada };

export function SalesReviewPage() {
  return (
    <ProtectedSection>
      <SalesReview />
    </ProtectedSection>
  );
}

function SalesReview() {
  const [pestana, setPestana] = useState<Pestana>("revisar");
  const [periodo, setPeriodo] = useState<Periodo>({ tipo: "semana" });
  const [barberoId, setBarberoId] = useState("");
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const cerrar = () => setDialogo(null);

  const personal = useStaff();
  const porRevisar = useSalesToReview();
  const ventas = useSales(periodo);
  const nombre = (id: string) => nombrePersona(personal.data, id);
  const barberoDe = (venta: VentaRegistrada) =>
    venta.companeroId ? `${nombre(venta.barberoId)} y ${nombre(venta.companeroId)}` : nombre(venta.barberoId);

  const delBarbero = (venta: VentaRegistrada) =>
    !barberoId || venta.barberoId === barberoId || venta.companeroId === barberoId;
  const todas = ventas.data?.filter(delBarbero) ?? [];
  const anuladas = todas.filter(({ anulada }) => anulada);

  const folio: Column<VentaRegistrada> = { header: "Folio", strong: true, cell: (venta) => venta.folio };
  const fecha: Column<VentaRegistrada> = { header: "Fecha y hora", cell: (venta) => fechaHoraVenta(venta.creadaEn) };
  const barbero: Column<VentaRegistrada> = { header: "Barbero", cell: barberoDe };
  const monto: Column<VentaRegistrada> = { header: "Monto", cell: (venta) => formatoMXN(venta.subtotalCentavos) };

  const columnasRevisar: Column<VentaRegistrada>[] = [
    folio,
    fecha,
    barbero,
    { header: "Servicio", cell: resumenVenta },
    monto,
    { header: "Comisión", cell: (venta) => formatoMXN(venta.comisionCentavos + venta.comisionCompaneroCentavos) },
    {
      header: "Acciones",
      cell: (venta) => (
        <Button variant="secondary" size="xs" onClick={() => setDialogo({ tipo: "revisar", venta })}>
          Revisar y asignar regla
        </Button>
      ),
    },
  ];

  const columnasTodas: Column<VentaRegistrada>[] = [
    folio,
    fecha,
    barbero,
    { header: "Servicios", cell: (venta) => <span className="block max-w-64 truncate">{resumenVenta(venta)}</span> },
    { header: "Pago", cell: (venta) => NOMBRE_METODO_PAGO[venta.metodoPago] },
    monto,
    { header: "Propina", cell: (venta) => (venta.propinaCentavos ? formatoMXN(venta.propinaCentavos) : "—") },
    { header: "Comisión", cell: (venta) => formatoMXN(venta.comisionCentavos + venta.comisionCompaneroCentavos) },
    {
      header: "Estado",
      cell: (venta) =>
        venta.anulada ? (
          <StatusBadge tone="muted">Anulada</StatusBadge>
        ) : estaPorRevisar(venta) ? (
          <StatusBadge tone="strong">Por revisar</StatusBadge>
        ) : (
          <StatusBadge>Registrada</StatusBadge>
        ),
    },
    {
      header: "Acciones",
      cell: (venta) =>
        venta.anulada ? (
          "—"
        ) : (
          <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "anular", venta })}>
            Anular
          </Button>
        ),
    },
  ];

  const columnasAnuladas: Column<VentaRegistrada>[] = [
    folio,
    fecha,
    barbero,
    monto,
    { header: "Motivo", cell: (venta) => <span className="block max-w-72 whitespace-normal">{venta.anulada?.motivo}</span> },
    { header: "Anuló", cell: (venta) => <span className="text-zinc-600">{venta.anulada?.por}</span> },
    { header: "Cuándo", cell: (venta) => (venta.anulada ? fechaHoraVenta(venta.anulada.en) : "") },
  ];

  const pendientes = porRevisar.data?.length ?? 0;

  return (
    <div className="mks-screen-transition flex flex-col gap-3">
      <PageHeader
        area="Ventas"
        title="Ventas anuladas y por revisar"
        description="Acceso protegido · Las ventas no se borran; las anulaciones conservan su historial."
      />

      <div role="group" aria-label="Mostrar" className="flex flex-wrap gap-2">
        <ToggleButton selected={pestana === "revisar"} onClick={() => setPestana("revisar")}>
          Por revisar{pendientes > 0 && ` (${pendientes})`}
        </ToggleButton>
        <ToggleButton selected={pestana === "todas"} onClick={() => setPestana("todas")}>
          Todas las ventas
        </ToggleButton>
        <ToggleButton selected={pestana === "anuladas"} onClick={() => setPestana("anuladas")}>
          Ventas anuladas
        </ToggleButton>
      </div>

      {pestana === "revisar" ? (
        <Panel
          title="Ventas con comisión de $0 por falta de regla"
          note="Estas ventas se guardaron automáticamente. Asigna una regla para calcular la comisión."
        >
          <Contenido
            consulta={porRevisar}
            vacio="No hay ventas por revisar. Todas tienen su comisión."
            etiqueta="Ventas por revisar"
            columnas={columnasRevisar}
            filas={porRevisar.data ?? []}
          />
        </Panel>
      ) : (
        <>
          <PeriodFilter value={periodo} onChange={setPeriodo} />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="flex gap-1 text-xs font-semibold">
              <span className="text-zinc-600">Periodo:</span>
              {nombrePeriodo(periodo)}
            </p>
            <SelectField label="Barbero" className="w-56" value={barberoId} onChange={(event) => setBarberoId(event.target.value)}>
              <option value="">Todos</option>
              {personal.data?.map(({ id }) => (
                <option key={id} value={id}>
                  {nombre(id)}
                </option>
              ))}
            </SelectField>
          </div>
          <div aria-busy={ventas.isPlaceholderData} className={cn("transition-opacity", ventas.isPlaceholderData && "opacity-60")}>
            {pestana === "todas" ? (
              <Panel title="Ventas del periodo" note="Las anuladas se quedan en la lista, pero no cuentan en los reportes.">
                <Contenido
                  consulta={ventas}
                  vacio="No hay ventas en este periodo."
                  etiqueta="Ventas del periodo"
                  columnas={columnasTodas}
                  filas={todas}
                />
              </Panel>
            ) : (
              <Panel title="Ventas anuladas" note="No cuentan en los reportes ni en la comisión del barbero.">
                <Contenido
                  consulta={ventas}
                  vacio="No hay ventas anuladas en este periodo."
                  etiqueta="Ventas anuladas"
                  columnas={columnasAnuladas}
                  filas={anuladas}
                />
              </Panel>
            )}
          </div>
        </>
      )}

      {dialogo?.tipo === "revisar" && (
        <AssignRuleModal
          venta={dialogo.venta}
          barbero={barberoDe(dialogo.venta)}
          onClose={cerrar}
          onVoid={() => setDialogo({ tipo: "anular", venta: dialogo.venta })}
        />
      )}
      {dialogo?.tipo === "anular" && <VoidSaleModal venta={dialogo.venta} onClose={cerrar} />}
    </div>
  );
}

interface ContenidoProps {
  consulta: { isPending: boolean; isError: boolean; refetch: () => unknown };
  vacio: string;
  etiqueta: string;
  columnas: Column<VentaRegistrada>[];
  filas: VentaRegistrada[];
}

function Contenido({ consulta, vacio, etiqueta, columnas, filas }: ContenidoProps) {
  if (consulta.isPending) {
    return (
      <div role="status" aria-label="Cargando ventas" className="flex flex-col gap-2">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );
  }
  if (consulta.isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="font-semibold">No se pudieron cargar las ventas. Revisa el internet.</p>
        <Button onClick={() => consulta.refetch()}>Reintentar</Button>
      </div>
    );
  }
  if (filas.length === 0) return <p className="py-4 text-sm font-medium text-zinc-600">{vacio}</p>;
  return <DataTable label={etiqueta} columns={columnas} rows={filas} rowKey={({ id }) => id} />;
}
