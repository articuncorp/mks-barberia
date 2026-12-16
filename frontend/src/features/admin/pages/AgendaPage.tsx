import {
  fechaEnCancun,
  formatoFechaLarga,
  formatoRango,
  lunesDe,
  sumarDias,
  type BarberoEnAgenda,
  type CitaAgenda,
} from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { Skeleton } from "@/shared/components/Skeleton";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { AgendaDayColumns } from "../components/AgendaDayColumns";
import { AgendaWeekGrid } from "../components/AgendaWeekGrid";
import { PageHeader } from "../components/PageHeader";
import { useAgendaDay, useAgendaWeek } from "../hooks/useAgenda";
import { AgendaDatePicker } from "../modals/AgendaDatePicker";
import { AppointmentDetailModal } from "../modals/AppointmentDetailModal";
import { BarberFilterPicker } from "../modals/BarberFilterPicker";
import { MoveAppointmentModal } from "../modals/MoveAppointmentModal";
import { NewAppointmentModal } from "../modals/NewAppointmentModal";

type Vista = "dia" | "semana";
type Dialogo =
  | { tipo: "nueva" }
  | { tipo: "fecha" }
  | { tipo: "barbero" }
  | { tipo: "cita"; cita: CitaAgenda }
  | { tipo: "mover"; cita: CitaAgenda };

export function AgendaPage() {
  const [vista, setVista] = useState<Vista>("dia");
  const [fecha, setFecha] = useState(() => fechaEnCancun(new Date()));
  const [barberoId, setBarberoId] = useState<string | null>(null);
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const cerrar = () => setDialogo(null);

  const dia = useAgendaDay(fecha, vista === "dia");
  const semana = useAgendaWeek(fecha, vista === "semana");
  const consulta = vista === "dia" ? dia : semana;

  // Todos los que aparecen en lo que se está viendo, para el filtro y el detalle.
  const conocidos = new Map<string, BarberoEnAgenda>();
  for (const agenda of vista === "dia" ? (dia.data ? [dia.data] : []) : (semana.data ?? [])) {
    for (const barbero of agenda.barberos) if (!conocidos.has(barbero.id)) conocidos.set(barbero.id, barbero);
  }
  const filtrado = barberoId ? conocidos.get(barberoId) : undefined;

  const paso = vista === "dia" ? 1 : 7;
  const lunes = lunesDe(fecha);
  const etiquetaFecha = vista === "dia" ? formatoFechaLarga(fecha) : formatoRango(lunes, sumarDias(lunes, 6));

  return (
    <div className="mks-screen-transition flex flex-col gap-4">
      <PageHeader
        area="Citas"
        title="Agenda"
        description="Reservas en pasos de 5 minutos · Las franjas grises indican horas fuera de turno"
        actions={
          <Button size="xs" onClick={() => setDialogo({ tipo: "nueva" })}>
            + Nueva cita
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Vista" className="flex gap-2">
          <ToggleButton selected={vista === "dia"} onClick={() => setVista("dia")}>
            Vista Día
          </ToggleButton>
          <ToggleButton selected={vista === "semana"} onClick={() => setVista("semana")}>
            Vista Semana
          </ToggleButton>
        </div>
        <div className="flex gap-1">
          <ToggleButton
            selected={false}
            aria-label={vista === "dia" ? "Día anterior" : "Semana anterior"}
            onClick={() => setFecha(sumarDias(fecha, -paso))}
            className="w-[42px] px-0"
          >
            ‹
          </ToggleButton>
          <ToggleButton selected={false} onClick={() => setDialogo({ tipo: "fecha" })} aria-label={`Cambiar fecha: ${etiquetaFecha}`}>
            {etiquetaFecha}
          </ToggleButton>
          <ToggleButton
            selected={false}
            aria-label={vista === "dia" ? "Día siguiente" : "Semana siguiente"}
            onClick={() => setFecha(sumarDias(fecha, paso))}
            className="w-[42px] px-0"
          >
            ›
          </ToggleButton>
        </div>
        <ToggleButton selected={false} onClick={() => setDialogo({ tipo: "barbero" })}>
          {filtrado ? filtrado.nombre : "Todos los barberos"}
        </ToggleButton>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-3">
        {consulta.isPending ? (
          <div role="status" aria-label="Cargando agenda" className="flex flex-col gap-2">
            {[0, 1, 2, 3, 4].map((index) => (
              <Skeleton key={index} className="h-16 w-full" />
            ))}
          </div>
        ) : consulta.isError ? (
          <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
            <p className="font-semibold">No se pudo cargar la agenda. Revisa el internet.</p>
            <Button onClick={() => consulta.refetch()}>Reintentar</Button>
          </div>
        ) : vista === "dia" && dia.data ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <p className="text-[13px] font-medium text-zinc-600">
                {dia.data.horarioSucursal
                  ? `Sucursal: ${dia.data.horarioSucursal.inicio} – ${dia.data.horarioSucursal.fin}`
                  : "Sucursal cerrada"}
              </p>
              {dia.data.citas.filter((cita) => !barberoId || cita.barberoId === barberoId).length === 0 && (
                <p className="text-sm font-semibold">
                  Sin citas agendadas para este día.{" "}
                  <span className="font-medium text-zinc-600">Cambia la fecha para consultar otro día.</span>
                </p>
              )}
            </div>
            <AgendaDayColumns
              agenda={dia.data}
              barberos={dia.data.barberos.filter(({ id }) => !barberoId || id === barberoId)}
              onSelect={(cita) => setDialogo({ tipo: "cita", cita })}
            />
          </div>
        ) : (
          semana.data && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-base font-bold">{formatoRango(lunes, sumarDias(lunes, 6))}</h2>
                <p className="text-xs font-medium text-zinc-600">
                  Toca un día para verlo por barbero, o una cita para ver su detalle.
                </p>
              </div>
              <AgendaWeekGrid
                semana={semana.data}
                barberoId={barberoId}
                onSelect={(cita) => setDialogo({ tipo: "cita", cita })}
                onOpenDay={(nueva) => {
                  setFecha(nueva);
                  setVista("dia");
                }}
              />
            </div>
          )
        )}
      </div>

      {dialogo?.tipo === "nueva" && (
        <NewAppointmentModal
          fechaInicial={fecha}
          barberoInicial={barberoId}
          onClose={cerrar}
          onCreated={(nueva) => setFecha(nueva)}
        />
      )}
      {dialogo?.tipo === "fecha" && <AgendaDatePicker fecha={fecha} onSelect={setFecha} onClose={cerrar} />}
      {dialogo?.tipo === "barbero" && (
        <BarberFilterPicker
          barberos={[...conocidos.values()]}
          barberoId={barberoId}
          onSelect={setBarberoId}
          onClose={cerrar}
        />
      )}
      {dialogo?.tipo === "cita" && (
        <AppointmentDetailModal
          cita={dialogo.cita}
          barbero={conocidos.get(dialogo.cita.barberoId)}
          onClose={cerrar}
          onMove={() => setDialogo({ tipo: "mover", cita: dialogo.cita })}
        />
      )}
      {dialogo?.tipo === "mover" && (
        <MoveAppointmentModal cita={dialogo.cita} onClose={cerrar} onMoved={(nueva) => setFecha(nueva)} />
      )}
    </div>
  );
}
