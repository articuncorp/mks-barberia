import { formatoHora, type Cita, type EstadoCita } from "@mks/shared";
import { Button } from "@/shared/components/Button";
import { cn } from "@/shared/lib/cn";

const OUTLINED = "border border-zinc-400 bg-zinc-100 text-zinc-600";

const BADGES: Record<EstadoCita, { label: string; className: string }> = {
  confirmada: { label: "Confirmada", className: "bg-zinc-900 text-white" },
  pendiente: { label: "Pendiente", className: OUTLINED },
  atendida: { label: "Atendida", className: "bg-zinc-100 text-zinc-600" },
  no_llego: { label: "No llegó", className: OUTLINED },
  cancelada: { label: "Cancelada", className: OUTLINED },
};

export function AppointmentRow({ cita, onCharge }: { cita: Cita; onCharge: () => void }) {
  const badge = BADGES[cita.estado];
  const canCharge = cita.estado === "confirmada" || cita.estado === "pendiente";

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-3.5 md:min-h-[76px] md:flex-row md:items-center md:gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3.5 md:gap-4">
        <time
          dateTime={cita.inicio}
          className="flex h-12 w-[78px] shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-[17px] font-bold"
        >
          {formatoHora(cita.inicio)}
        </time>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <p className="truncate text-base font-bold">{cita.clienteNombre}</p>
          <p className="truncate text-sm font-medium text-zinc-600">{cita.resumen}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-zinc-100 pt-2.5 md:gap-4 md:border-t-0 md:pt-0">
        <span
          className={cn(
            "flex h-8 w-[114px] shrink-0 items-center justify-center rounded-xl text-xs font-semibold md:w-[124px]",
            badge.className,
          )}
        >
          {badge.label}
        </span>
        <div className="flex h-12 w-[134px] shrink-0 items-center justify-center">
          {canCharge ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={onCharge}
              aria-label={`Cobrar cita de ${cita.clienteNombre}`}
              className="w-full text-[15px]"
            >
              Cobrar cita
            </Button>
          ) : (
            <span aria-hidden="true" className="text-sm font-medium text-zinc-600">
              —
            </span>
          )}
        </div>
      </div>
    </li>
  );
}
