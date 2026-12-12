import { cn } from "@/shared/lib/cn";
import { Icono, MarcaMks } from "./Assets";
import { Button } from "./Button";

/** Segundos restantes a partir de los que se muestra la cuenta regresiva. */
const INACTIVITY_WARNING_SECONDS = 30;

interface TopBarProps {
  branchName?: string;
  barberName?: string;
  /** Segundos para cerrar la sesión por inactividad; sin valor no se muestra el aviso. */
  inactivitySecondsLeft?: number;
  statusText?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function TopBar({
  branchName = "Sucursal Principal",
  barberName,
  inactivitySecondsLeft,
  statusText,
  actionLabel,
  onAction,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 w-full border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-3 px-4 md:h-20 md:px-9">
        <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
          <MarcaMks />
          <div className="h-[23px] w-px shrink-0 bg-zinc-200" />
          <p className="truncate text-xs font-medium text-zinc-600 md:text-[13px]">{branchName}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 md:gap-3.5">
          {inactivitySecondsLeft !== undefined && (
            <InactivityNotice secondsLeft={inactivitySecondsLeft} />
          )}

          {barberName && (
            <div className="flex items-center gap-1.5">
              <Icono nombre="sesion" />
              <span className="max-w-[110px] truncate text-[13px] font-semibold sm:max-w-none md:text-sm">
                {barberName}
              </span>
            </div>
          )}

          {statusText && (
            <p className="text-xs font-semibold whitespace-nowrap text-zinc-600 md:text-[13px]">
              {statusText}
            </p>
          )}

          {actionLabel && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onAction}
              className="rounded-lg px-3 text-xs md:px-3.5 md:text-[13px]"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function InactivityNotice({ secondsLeft }: { secondsLeft: number }) {
  const isWarning = secondsLeft <= INACTIVITY_WARNING_SECONDS;
  return (
    <div
      title="Por seguridad, la sesión del barbero se cierra automáticamente tras 2 minutos sin actividad."
      className={cn(
        "hidden items-center gap-1.5 rounded-lg px-2 py-1 lg:flex",
        isWarning ? "bg-zinc-100 text-zinc-900" : "text-zinc-600",
      )}
    >
      <Icono nombre="inactividad" />
      <span className="text-xs font-medium whitespace-nowrap">
        {isWarning
          ? `Cierre por inactividad en ${secondsLeft}s`
          : "Cierre automático · 2 min inactividad"}
      </span>
    </div>
  );
}
