import { formatoHora, formatoMXN, type Barbero, type Cita } from "@mks/shared";
import { useState } from "react";
import { Icono } from "@/shared/components/Assets";
import { Button } from "@/shared/components/Button";
import { KpiCard } from "@/shared/components/KpiCard";
import { Skeleton } from "@/shared/components/Skeleton";
import { TopBar } from "@/shared/components/TopBar";
import { AppointmentRow } from "../components/AppointmentRow";
import { TakeBreakModal } from "../components/TakeBreakModal";
import { useBarberHome } from "../hooks/useBarberHome";
import { useActiveBreak, useEndBreak } from "../hooks/useBreak";

/** Segundos restantes a partir de los que el aviso muestra la cuenta regresiva. */
const WARNING_SECONDS = 30;

interface BarberHomeScreenProps {
  barbero: Barbero;
  secondsLeft: number;
  onNewSale: (cita?: Cita) => void;
  onLogout: () => void;
}

export function BarberHomeScreen({
  barbero,
  secondsLeft,
  onNewSale,
  onLogout,
}: BarberHomeScreenProps) {
  const inicio = useBarberHome(barbero.id);
  const descanso = useActiveBreak(barbero.id);
  const terminar = useEndBreak(barbero.id);
  const [tomandoDescanso, setTomandoDescanso] = useState(false);

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <TopBar barberName={barbero.nombre} actionLabel="Cerrar sesión" onAction={onLogout} />

      <main className="mks-screen-transition mx-auto flex w-full max-w-7xl flex-1 flex-col gap-[18px] px-4 pt-5 pb-16 md:px-9 md:pt-[26px]">
        <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-bold tracking-[1.2px] text-zinc-600 md:text-xs">
              RESUMEN PERSONAL
            </p>
            <h1 className="text-[30px] leading-tight font-bold md:text-[39px]">Tu inicio</h1>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-[18px]">
            <InactivityNotice secondsLeft={secondsLeft} />
            {!descanso.data && (
              <Button
                variant="secondary"
                size="lg"
                disabled={descanso.isPending}
                onClick={() => setTomandoDescanso(true)}
                className="w-full sm:w-auto"
              >
                Tomar descanso
              </Button>
            )}
            <Button size="lg" onClick={() => onNewSale()} className="w-full sm:w-[267px]">
              + Registrar nueva venta
            </Button>
          </div>
        </div>

        {descanso.data && (
          <section
            aria-label="Descanso en curso"
            className="flex flex-col gap-3 rounded-xl border border-zinc-900 bg-zinc-900 p-4 text-white sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-lg font-bold">
                {descanso.data.tipo === "descanso" ? "Estás en descanso" : "Tienes una ausencia registrada"} hasta las{" "}
                {formatoHora(descanso.data.fin)}
              </p>
              <p className="text-sm font-medium text-zinc-300">Mientras dure no se te agendan citas.</p>
            </div>
            <Button
              variant="secondary"
              disabled={terminar.isPending}
              onClick={() => terminar.mutate(undefined)}
              className="w-full sm:w-auto"
            >
              {terminar.isPending ? "Terminando…" : descanso.data.tipo === "descanso" ? "Terminar descanso" : "Ya regresé"}
            </Button>
          </section>
        )}

        {inicio.isPending ? (
          <BarberHomeSkeleton />
        ) : inicio.isError ? (
          <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
            <p className="font-semibold">No se pudo cargar tu resumen. Revisa el internet.</p>
            <Button onClick={() => inicio.refetch()}>Reintentar</Button>
          </div>
        ) : (
          <>
            <section
              aria-label="Tus números"
              className="grid w-full grid-cols-1 gap-3.5 md:grid-cols-2"
            >
              <KpiCard
                title="Tus ventas de hoy"
                value={formatoMXN(inicio.data.resumen.ventasHoyCentavos)}
                detail={contar(inicio.data.resumen.serviciosHoy, "servicio")}
              />
              <KpiCard
                title="Comisión acumulada de la semana"
                value={formatoMXN(inicio.data.resumen.comisionSemanaCentavos)}
                detail="Semana actual"
              />
            </section>

            <section className="flex w-full flex-col gap-2.5">
              <div className="flex items-baseline gap-3">
                <h2 className="text-[22px] font-bold md:text-[25px]">Tus citas de hoy</h2>
                <span className="text-sm font-medium text-zinc-600">
                  {contar(inicio.data.citas.length, "cita")}
                </span>
              </div>
              {inicio.data.citas.length === 0 ? (
                <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm font-medium text-zinc-600">
                  No tienes citas para hoy.
                </p>
              ) : (
                <ul className="flex w-full flex-col gap-2">
                  {inicio.data.citas.map((cita) => (
                    <AppointmentRow key={cita.id} cita={cita} onCharge={() => onNewSale(cita)} />
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
      {tomandoDescanso && <TakeBreakModal barberoId={barbero.id} onClose={() => setTomandoDescanso(false)} />}
    </div>
  );
}

function contar(cantidad: number, singular: string) {
  return `${cantidad} ${singular}${cantidad === 1 ? "" : "s"}`;
}

function InactivityNotice({ secondsLeft }: { secondsLeft: number }) {
  const isWarning = secondsLeft <= WARNING_SECONDS;
  return (
    <div className="flex items-center gap-[7px] whitespace-nowrap">
      <Icono nombre="inactividad" />
      <p
        className={
          isWarning
            ? "text-xs font-semibold text-zinc-900 md:text-[13px]"
            : "text-xs font-medium text-zinc-600 md:text-[13px]"
        }
      >
        {isWarning ? "Tu sesión se cierra" : "Cierre automático tras"}
        <br />
        {isWarning ? `en ${secondsLeft} s` : "2 min de inactividad"}
      </p>
    </div>
  );
}

function BarberHomeSkeleton() {
  return (
    <div role="status" aria-label="Cargando tu resumen" className="flex w-full flex-col gap-[18px]">
      <div className="grid w-full grid-cols-1 gap-3.5 md:grid-cols-2">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="flex h-[132px] flex-col justify-between rounded-xl border border-zinc-200 bg-white p-[18px]"
          >
            <Skeleton className="h-[18px] w-[46%]" />
            <Skeleton className="h-9 w-[36%]" />
            <Skeleton className="h-3.5 w-[28%]" />
          </div>
        ))}
      </div>
      <div className="flex w-full flex-col gap-2.5">
        <Skeleton className="h-8 w-[190px]" />
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="flex min-h-[76px] items-center gap-4 rounded-xl border border-zinc-200 bg-white p-3.5"
          >
            <Skeleton className="h-12 w-[78px] shrink-0 rounded-xl" />
            <div className="flex flex-1 flex-col gap-[7px]">
              <Skeleton className="h-[17px] w-[132px]" />
              <Skeleton className="h-3.5 w-[60%] max-w-[196px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
