import { fechaEnCancun, formatoDiaCorto, formatoHora, type AgendaDia, type CitaAgenda } from "@mks/shared";
import { cn } from "@/shared/lib/cn";
import { AppointmentCard } from "./AppointmentCard";

interface AgendaWeekGridProps {
  semana: AgendaDia[];
  /** Si hay filtro, solo las de ese barbero. */
  barberoId: string | null;
  onSelect: (cita: CitaAgenda) => void;
  onOpenDay: (fecha: string) => void;
}

/** Vista Semana: una columna por día con sus citas en orden. */
export function AgendaWeekGrid({ semana, barberoId, onSelect, onOpenDay }: AgendaWeekGridProps) {
  const hoy = fechaEnCancun(new Date());
  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-fit grid-cols-[repeat(7,minmax(128px,1fr))] gap-2">
        {semana.map((dia) => {
          const nombres = new Map(dia.barberos.map(({ id, nombre }) => [id, nombre]));
          const citas = dia.citas.filter((cita) => !barberoId || cita.barberoId === barberoId);
          const esHoy = dia.fecha === hoy;
          return (
            <section key={dia.fecha} aria-label={formatoDiaCorto(dia.fecha)} className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onOpenDay(dia.fecha)}
                aria-label={`Ver el ${formatoDiaCorto(dia.fecha)} por barbero`}
                className={cn(
                  "flex cursor-pointer flex-col gap-0.5 rounded-lg border px-2 py-2 text-left transition",
                  esHoy ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-zinc-100 hover:border-zinc-400",
                )}
              >
                <span className="text-[13px] font-bold">
                  {formatoDiaCorto(dia.fecha)}
                  {esHoy && " · Hoy"}
                </span>
                <span className={cn("text-[11px] font-medium", esHoy ? "text-zinc-300" : "text-zinc-600")}>
                  {dia.horarioSucursal ? `${dia.horarioSucursal.inicio}–${dia.horarioSucursal.fin}` : "Cerrado"}
                </span>
                {citas.length === 0 && (
                  <span className={cn("text-[11px] font-medium", esHoy ? "text-zinc-300" : "text-zinc-600")}>Sin citas</span>
                )}
              </button>
              {citas.map((cita) => (
                <AppointmentCard
                  key={cita.id}
                  cita={cita}
                  onSelect={onSelect}
                  overline={`${formatoHora(cita.inicio)} · ${nombres.get(cita.barberoId) ?? ""}`}
                />
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
