import { apartaLugar, formatoHora, type CitaAgenda } from "@mks/shared";
import type { CSSProperties } from "react";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { cn } from "@/shared/lib/cn";
import { NOMBRE_ESTADO_CITA, TONO_ESTADO_CITA } from "../agenda";

interface AppointmentCardProps {
  cita: CitaAgenda;
  onSelect: (cita: CitaAgenda) => void;
  /** Para la cuadrícula del día: si la cita es corta, todo va en una línea. */
  compact?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Texto chico arriba del nombre en la vista semana: "11:00 · Carlos". */
  overline?: string;
}

export function AppointmentCard({ cita, onSelect, compact, className, style, overline }: AppointmentCardProps) {
  const horario = `${formatoHora(cita.inicio)}–${formatoHora(cita.fin)}`;
  const estado = NOMBRE_ESTADO_CITA[cita.estado];
  // Cancelada y "no llegó" ya no apartan el lugar: se ven punteadas y quedan debajo.
  const cerrada = !apartaLugar(cita) && cita.estado !== "atendida";

  return (
    <button
      type="button"
      onClick={() => onSelect(cita)}
      aria-label={`${cita.clienteNombre}, ${cita.resumen}, ${horario}, ${estado}`}
      style={style}
      className={cn(
        "flex min-w-0 cursor-pointer overflow-hidden rounded-lg border bg-white text-left transition hover:border-zinc-500 focus-visible:z-20",
        cerrada ? "z-0 border-dashed border-zinc-300 bg-zinc-50 text-zinc-600" : "z-10 border-zinc-300 shadow-xs",
        compact ? "items-center gap-2 px-2 py-0.5" : "items-start justify-between gap-2 p-2",
        className,
      )}
    >
      {compact ? (
        <span className="min-w-0 truncate text-[11px] font-semibold">
          {formatoHora(cita.inicio)} · {cita.clienteNombre}
          <span className="font-medium text-zinc-600"> · {estado}</span>
        </span>
      ) : (
        <>
          <span className="flex min-w-0 flex-col gap-0.5">
            {overline && <span className="truncate text-[11px] font-medium text-zinc-600">{overline}</span>}
            <span className={cn("truncate text-[13px] font-bold", cita.estado === "cancelada" && "line-through")}>
              {cita.clienteNombre}
            </span>
            <span className="line-clamp-2 text-[11px] font-medium text-zinc-600">
              {overline ? estado : `${cita.resumen} · ${horario}`}
            </span>
          </span>
          {!overline && (
            <span className="shrink-0">
              <StatusBadge tone={TONO_ESTADO_CITA[cita.estado]}>{estado}</StatusBadge>
            </span>
          )}
        </>
      )}
    </button>
  );
}
