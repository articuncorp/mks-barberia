import type { Barbero } from "@mks/shared";
import { Icono } from "@/shared/components/Assets";
import { Button } from "@/shared/components/Button";
import { TopBar } from "@/shared/components/TopBar";
import { BarberCard, BarberCardSkeleton } from "../components/BarberCard";
import { useBarberos } from "../hooks/useBarberos";

interface BarberListScreenProps {
  onSelect: (barbero: Barbero) => void;
  onOwnerAccess: () => void;
}

export function BarberListScreen({ onSelect, onOwnerAccess }: BarberListScreenProps) {
  const barberos = useBarberos();

  return (
    <div className="flex min-h-dvh w-full flex-col">
      <TopBar actionLabel="Acceso Dueño" onAction={onOwnerAccess} />

      <main className="mks-screen-transition mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-7 px-4 pt-7 pb-16 md:gap-9 md:px-9 md:pt-10">
        <div className="flex flex-col items-center gap-2 text-center md:gap-2.5">
          <p className="text-[11px] font-bold tracking-[1.2px] text-zinc-600 md:text-xs">
            TERMINAL DE MOSTRADOR
          </p>
          <h1 className="text-[30px] leading-tight font-bold sm:text-[38px] md:text-[46px]">
            ¿Quién va a atender?
          </h1>
          <p className="text-[15px] font-medium text-zinc-600 md:text-lg">
            Selecciona tu perfil para iniciar tu turno.
          </p>
        </div>

        {barberos.isError ? (
          <div role="alert" className="flex flex-col items-center gap-4 text-center">
            <p className="font-semibold">No se pudieron cargar los barberos. Revisa el internet.</p>
            <Button onClick={() => barberos.refetch()}>Reintentar</Button>
          </div>
        ) : (
          <div
            aria-busy={barberos.isPending}
            className="grid w-full max-w-[866px] grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-4"
          >
            {barberos.isPending
              ? [0, 1, 2].map((index) => <BarberCardSkeleton key={index} />)
              : barberos.data.map((barbero) => (
                  <BarberCard
                    key={barbero.id}
                    barbero={barbero}
                    onSelect={() => onSelect(barbero)}
                  />
                ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Icono nombre="candado" />
          <p className="text-[13px] font-medium text-zinc-600 md:text-sm">
            Acceso individual protegido por PIN
          </p>
        </div>
      </main>
    </div>
  );
}
