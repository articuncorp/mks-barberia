import { formatoMXN, type VentaGuardada } from "@mks/shared";
import { useEffect, useEffectEvent, useState } from "react";
import { Icono } from "@/shared/components/Assets";
import { Button } from "@/shared/components/Button";
import { TopBar } from "@/shared/components/TopBar";

const AUTO_RETURN_SECONDS = 5;

export function SaleSavedScreen({ venta, onClose }: { venta: VentaGuardada; onClose: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(AUTO_RETURN_SECONDS);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (secondsLeft === 0) {
      close();
      return;
    }
    const timeout = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsLeft]);

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <TopBar statusText="Sesión de venta finalizada" />

      <main className="mks-screen-transition flex w-full flex-1 items-center justify-center px-4 py-6 md:px-9">
        <div className="flex w-full max-w-[748px] flex-col items-center justify-center gap-5 rounded-xl border border-zinc-200 bg-white p-6 text-center md:min-h-[504px]">
          <div className="mks-check-pop grid size-20 shrink-0 place-items-center rounded-full bg-zinc-900">
            <Icono nombre="palomita" />
          </div>

          <div role="status" className="flex flex-col gap-1">
            <p className="text-xs font-bold tracking-[0.96px] text-zinc-600">COBRO COMPLETADO</p>
            <h1 className="text-[26px] leading-tight font-bold sm:text-4xl">
              Venta registrada con éxito
            </h1>
          </div>

          <div className="flex w-full max-w-[510px] flex-col items-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2.5">
            <p className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 text-sm font-medium text-zinc-600">
              <span>
                Total <Value centavos={venta.totalCentavos} />
              </span>
              <span>
                Tu comisión <Value centavos={venta.comisionCentavos} />
              </span>
            </p>
            {venta.comisionCompaneroCentavos > 0 && (
              <p className="text-xs font-medium text-zinc-600">
                Comisión del otro barbero:{" "}
                <span className="font-bold text-zinc-900">
                  {formatoMXN(venta.comisionCompaneroCentavos)}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-[13px] font-medium text-zinc-600 md:text-sm">
              Cerrando sesión y volviendo a la lista de barberos automáticamente...
            </p>
            <p className="flex h-[34px] items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100 px-4 text-sm font-bold tabular-nums">
              <Icono nombre="cuenta-regresiva" />
              {secondsLeft} s
            </p>
          </div>

          <Button onClick={onClose} className="w-full max-w-[346px]">
            Volver a la lista de barberos ahora
          </Button>
        </div>
      </main>
    </div>
  );
}

function Value({ centavos }: { centavos: number }) {
  return <span className="text-xl font-bold text-zinc-900">{formatoMXN(centavos)}</span>;
}
