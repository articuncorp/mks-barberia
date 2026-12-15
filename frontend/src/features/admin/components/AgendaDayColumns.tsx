import {
  aMinutos,
  deMinutos,
  intervaloDeBloqueo,
  minutoDelDia,
  type AgendaDia,
  type BarberoEnAgenda,
  type CitaAgenda,
} from "@mks/shared";
import { nombreEnAgenda } from "../agenda";
import { AppointmentCard } from "./AppointmentCard";

/** 96 px por hora: una cita de 30 minutos alcanza para nombre, servicio y estado. */
const PX_POR_MIN = 1.6;
/** Abajo de esto la tarjeta va en una sola línea. */
const ALTO_MINIMO_COMPLETO = 44;
const ALTO_MINIMO = 20;

interface AgendaDayColumnsProps {
  agenda: AgendaDia;
  barberos: BarberoEnAgenda[];
  onSelect: (cita: CitaAgenda) => void;
}

/** Vista Día: una columna por barbero, con franjas grises fuera de su turno. */
export function AgendaDayColumns({ agenda, barberos, onSelect }: AgendaDayColumnsProps) {
  const sucursal = agenda.horarioSucursal;
  if (!sucursal) {
    return <p className="py-12 text-center text-sm font-semibold">La sucursal no abre este día.</p>;
  }

  const abre = aMinutos(sucursal.inicio);
  const cierra = aMinutos(sucursal.fin);
  const alto = (cierra - abre) * PX_POR_MIN;
  const y = (minuto: number) => (minuto - abre) * PX_POR_MIN;
  const horas: number[] = [];
  for (let minuto = Math.ceil(abre / 60) * 60; minuto <= cierra; minuto += 60) horas.push(minuto);

  return (
    <div className="overflow-x-auto overflow-y-hidden">
      <div
        className="grid min-w-fit"
        style={{ gridTemplateColumns: `60px repeat(${barberos.length}, minmax(180px, 1fr))` }}
      >
        <div className="flex items-center px-2 text-[13px] font-semibold text-zinc-600">Hora</div>
        {barberos.map((barbero) => (
          <div key={barbero.id} className="flex flex-col gap-0.5 border-l border-zinc-200 bg-zinc-100 px-2 py-2 first:rounded-tl-lg last:rounded-tr-lg">
            <span className="truncate text-[15px] font-bold">{nombreEnAgenda(barbero)}</span>
            <span className="text-[11px] font-medium text-zinc-600">
              {barbero.turno ? `${barbero.turno.inicio}–${barbero.turno.fin}` : "No trabaja este día"}
            </span>
          </div>
        ))}

        <div className="relative" style={{ height: alto }}>
          {horas.map((minuto) => (
            <span
              key={minuto}
              className="absolute left-2 -translate-y-1/2 text-[13px] font-semibold text-zinc-600 first:translate-y-0"
              style={{ top: y(minuto) + (minuto === cierra ? -8 : 0) }}
            >
              {deMinutos(minuto)}
            </span>
          ))}
        </div>

        {barberos.map((barbero) => {
          const inicioTurno = barbero.turno ? Math.max(aMinutos(barbero.turno.inicio), abre) : cierra;
          const finTurno = barbero.turno ? Math.min(aMinutos(barbero.turno.fin), cierra) : cierra;
          const suyas = agenda.citas.filter((cita) => cita.barberoId === barbero.id);
          return (
            <div
              key={barbero.id}
              role="group"
              aria-label={`Agenda de ${barbero.nombre}`}
              className="relative border-l border-zinc-200"
              style={{ height: alto }}
            >
              {inicioTurno > abre && (
                <div aria-hidden className="absolute inset-x-0 top-0 bg-zinc-100" style={{ height: y(inicioTurno) }} />
              )}
              {finTurno < cierra && (
                <div
                  aria-hidden
                  className="absolute inset-x-0 bg-zinc-100"
                  style={{ top: y(Math.max(finTurno, inicioTurno)), bottom: 0 }}
                />
              )}
              {/* Marcas de 5 minutos a la izquierda. */}
              <div
                aria-hidden
                className="absolute inset-y-0 left-0 w-1.5"
                style={{
                  backgroundImage: `repeating-linear-gradient(to bottom, #d4d4d8 0 1px, transparent 1px ${5 * PX_POR_MIN}px)`,
                }}
              />
              {horas.filter((minuto) => minuto < cierra).map((minuto) => (
                <div key={minuto} aria-hidden className="absolute inset-x-0 border-t border-zinc-200" style={{ top: y(minuto) }} />
              ))}
              {agenda.bloqueos
                .filter((bloqueo) => bloqueo.barberoId === barbero.id)
                .map((bloqueo) => {
                  const intervalo = intervaloDeBloqueo(bloqueo, agenda.fecha);
                  if (!intervalo) return null;
                  const desde = Math.max(intervalo.inicio, abre);
                  const hasta = Math.min(intervalo.fin, cierra);
                  if (hasta <= desde) return null;
                  const nombre = bloqueo.tipo === "descanso" ? "Descanso" : "Ausencia";
                  return (
                    <div
                      key={bloqueo.id}
                      className="absolute right-2 left-3 overflow-hidden rounded-md border border-dashed border-zinc-400 px-2 py-0.5 text-[11px] font-semibold text-zinc-700"
                      style={{
                        top: y(desde) + 1,
                        height: Math.max((hasta - desde) * PX_POR_MIN - 2, ALTO_MINIMO),
                        backgroundImage: "repeating-linear-gradient(135deg, #f4f4f5 0 6px, #e4e4e7 6px 12px)",
                      }}
                    >
                      {nombre} · {deMinutos(intervalo.inicio === 0 ? abre : intervalo.inicio)}–
                      {deMinutos(intervalo.fin === 24 * 60 ? cierra : intervalo.fin)}
                    </div>
                  );
                })}
              {suyas.map((cita) => {
                const inicio = minutoDelDia(cita.inicio);
                const altoCita = Math.max((minutoDelDia(cita.fin) - inicio) * PX_POR_MIN - 2, ALTO_MINIMO);
                return (
                  <AppointmentCard
                    key={cita.id}
                    cita={cita}
                    onSelect={onSelect}
                    compact={altoCita < ALTO_MINIMO_COMPLETO}
                    className="absolute right-2 left-3"
                    style={{ top: y(inicio) + 1, height: altoCita }}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
