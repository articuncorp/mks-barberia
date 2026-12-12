import type { Barbero } from "@mks/shared";
import { Icono } from "@/shared/components/Assets";
import { Skeleton } from "@/shared/components/Skeleton";
import { nombreVisible } from "../nombreVisible";

interface BarberCardProps {
  barbero: Barbero;
  onSelect: () => void;
}

export function BarberCard({ barbero, onSelect }: BarberCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex min-h-[148px] w-full cursor-pointer flex-col items-start justify-between rounded-xl border border-zinc-200 bg-white p-5 text-left transition-all duration-200 ease-out hover:border-zinc-500 hover:shadow-xs active:scale-[0.98] md:h-[231px] md:p-[22px]"
    >
      <span className="flex w-full items-start justify-between gap-2">
        <span className="flex size-[60px] shrink-0 items-center justify-center rounded-xl bg-zinc-100 transition-colors duration-200 group-hover:bg-zinc-200/70 md:size-[66px]">
          <Icono nombre="perfil-claro" />
        </span>
        {barbero.pinBloqueado && (
          <span className="rounded-lg border border-zinc-300 bg-zinc-100 px-2 py-1 text-[11px] font-semibold text-zinc-600">
            PIN bloqueado
          </span>
        )}
      </span>

      <span className="mt-4 flex w-full items-center justify-between gap-3 md:mt-0">
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-xl leading-snug font-bold md:text-[22px]">
            {nombreVisible(barbero)}
          </span>
          <span className="truncate text-sm font-medium text-zinc-600">
            {barbero.rol === "dueno" ? "Dueño y barbero" : "Barbero"}
          </span>
        </span>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:bg-zinc-200 md:size-10">
          <Icono nombre="flecha" />
        </span>
      </span>
    </button>
  );
}

export function BarberCardSkeleton() {
  return (
    <div className="flex min-h-[148px] flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 md:h-[231px] md:p-[22px]">
      <Skeleton className="size-[60px] rounded-xl md:size-[66px]" />
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-[72%]" />
          <Skeleton className="h-[15px] w-[48%]" />
        </div>
        <Skeleton className="size-10 shrink-0 rounded-xl" />
      </div>
    </div>
  );
}
