import {
  formatoHora,
  formatoMXN,
  type Barbero,
  type Desglose,
  type VentaGuardada,
} from "@mks/shared";
import type { ReactNode } from "react";
import { Icono } from "@/shared/components/Assets";
import { Button } from "@/shared/components/Button";
import { TopBar } from "@/shared/components/TopBar";
import { cn } from "@/shared/lib/cn";
import { CommissionCard } from "../components/CommissionCard";
import { useBarberHome } from "../hooks/useBarberHome";
import { useBarberos } from "../hooks/useBarberos";
import { useSaveSale } from "../hooks/useSaveSale";
import { NOMBRE_ESTILO, NOMBRE_METODO_PAGO, nombreEnVenta } from "../nombres";
import type { SaleDraft } from "../saleDraft";

interface SaleSummaryScreenProps {
  barbero: Barbero;
  draft: SaleDraft;
  desglose: Desglose;
  secondsLeft: number;
  onEdit: () => void;
  onSaved: (venta: VentaGuardada) => void;
}

export function SaleSummaryScreen({
  barbero,
  draft,
  desglose,
  secondsLeft,
  onEdit,
  onSaved,
}: SaleSummaryScreenProps) {
  const barberos = useBarberos();
  const inicio = useBarberHome(barbero.id);
  const saveSale = useSaveSale();
  const companero = barberos.data?.find(({ id }) => id === draft.companeroId);
  const cita = inicio.data?.citas.find(({ id }) => id === draft.citaId);

  const save = () =>
    saveSale.mutate(
      {
        id: draft.id,
        barberoId: barbero.id,
        itemIds: desglose.lineas.map(({ item }) => item.id),
        estiloCorte: draft.estilo,
        companeroId: draft.companeroId,
        citaId: draft.citaId,
        metodoPago: draft.metodoPago,
        propinaCentavos: draft.propinaCentavos,
        creadaEnDispositivo: new Date().toISOString(),
      },
      { onSuccess: onSaved },
    );

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <TopBar barberName={barbero.nombre} inactivitySecondsLeft={secondsLeft} />

      <main className="mks-screen-transition flex w-full flex-1 items-center justify-center px-4 py-5 md:px-9">
        <div className="flex w-full max-w-[906px] flex-col gap-[15px] rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">
          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-bold tracking-[0.96px] text-zinc-600 md:text-xs">
              VERIFICACIÓN DE COBRO
            </p>
            <h1 className="text-[28px] leading-tight font-bold md:text-4xl">Resumen de venta</h1>
          </div>

          {saveSale.isError && (
            <div
              role="alert"
              className="mks-shake flex items-center gap-2.5 rounded-xl border border-zinc-400 bg-zinc-100 p-3"
            >
              <Icono nombre="alerta" />
              <p className="text-[13px] font-semibold md:text-sm">
                {navigator.onLine
                  ? "No se pudo guardar la venta, intenta de nuevo"
                  : "Sin conexión a internet. No se pudo guardar, intenta de nuevo"}
              </p>
            </div>
          )}

          <div className="grid w-full grid-cols-1 gap-3.5 md:grid-cols-[minmax(0,1fr)_minmax(300px,352px)]">
            <section
              aria-label="Servicios y paquetes"
              className="flex flex-col justify-between gap-4 rounded-xl bg-zinc-100 p-3.5 md:min-h-[292px]"
            >
              <div className="flex flex-col gap-2">
                <SectionTitle>SERVICIOS Y PAQUETES</SectionTitle>
                <ul className="flex flex-col gap-1.5">
                  {desglose.lineas.map(({ item, precioCentavos }) => (
                    <li key={item.id} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-zinc-200 bg-white p-2.5">
                        <div className="min-w-0">
                          <p className="text-[15px] font-semibold">{nombreEnVenta(item)}</p>
                          {item.tipo === "paquete" && (
                            <p className="text-xs font-medium text-zinc-600">
                              {NOMBRE_ESTILO[draft.estilo]}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 text-[15px] font-bold">
                          {formatoMXN(precioCentavos)}
                        </p>
                      </div>
                      {item.tipo === "promocion" && (
                        <p className="pl-2 text-xs font-semibold">
                          <span className="font-medium text-zinc-600">Barberos asignados: </span>
                          {companero
                            ? `${barbero.nombre} (1 corte) + ${companero.nombre} (1 corte)`
                            : `${barbero.nombre} (2 cortes)`}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-2">
                <Row label="Método de pago" className="text-sm text-zinc-600">
                  {NOMBRE_METODO_PAGO[draft.metodoPago]}
                </Row>
                <Row label="Cita vinculada" className="text-[13px] text-zinc-600">
                  {cita
                    ? `${formatoHora(cita.inicio)} · ${cita.clienteNombre}`
                    : "Sin cita vinculada"}
                </Row>
              </div>
            </section>

            <section
              aria-label="Importes"
              className="flex flex-col gap-2.5 rounded-xl bg-zinc-100 p-3.5 md:min-h-[292px]"
            >
              <SectionTitle>IMPORTES</SectionTitle>
              <Row label="Subtotal servicios" className="text-[15px] font-semibold">
                {formatoMXN(desglose.subtotalCentavos)}
              </Row>
              <Row label="Propina (aparte)" className="text-[15px] font-semibold">
                {formatoMXN(desglose.propinaCentavos)}
              </Row>
              <Row
                label="Total cobrado"
                className="border-t border-zinc-200 pt-2.5 text-[21px] font-semibold"
              >
                {formatoMXN(desglose.totalCentavos)}
              </Row>
              <CommissionCard desglose={desglose} barbero={barbero} companero={companero} />
            </section>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-zinc-100 p-2.5">
            <Icono nombre="informacion" />
            <p className="text-xs font-semibold text-zinc-600 md:text-[13px]">
              Verifica los datos. Una vez guardada, solo el dueño puede anular esta venta.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
            <Button
              variant="secondary"
              disabled={saveSale.isPending}
              onClick={onEdit}
              className="sm:w-[188px]"
            >
              ← Volver y editar
            </Button>
            <Button disabled={saveSale.isPending} onClick={save} className="sm:w-[277px]">
              {saveSale.isPending
                ? "Guardando venta..."
                : saveSale.isError
                  ? "Reintentar guardar venta"
                  : "Confirmar y guardar venta"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <p className="text-xs font-bold tracking-[0.96px] text-zinc-600">{children}</p>;
}

interface RowProps {
  label: string;
  className?: string;
  children: ReactNode;
}

function Row({ label, className, children }: RowProps) {
  return (
    <p className={cn("flex items-center justify-between gap-2 font-medium", className)}>
      {label} <span className="truncate font-bold text-zinc-900">{children}</span>
    </p>
  );
}
