import { formatoMXN, precioSegunEstilo, type EstiloCorte, type ItemCatalogo } from "@mks/shared";
import { cn } from "@/shared/lib/cn";

interface CatalogItemCardProps {
  item: ItemCatalogo;
  estilo: EstiloCorte;
  selected: boolean;
  onToggle: () => void;
}

export function CatalogItemCard({ item, estilo, selected, onToggle }: CatalogItemCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={!item.disponibleHoy}
      onClick={onToggle}
      className={cn(
        "flex min-h-20 w-full cursor-pointer flex-col items-start gap-1.5 rounded-xl border bg-white p-2.5 text-left transition duration-150 ease-out enabled:active:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500",
        selected ? "border-zinc-900" : "border-zinc-200 enabled:hover:border-zinc-400",
      )}
    >
      <span className="flex w-full items-start justify-between gap-1.5">
        <span className="text-[15px] leading-snug font-bold">{item.nombre}</span>
        {item.disponibleHoy && (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-[22px] shrink-0 place-items-center rounded-md border text-[13px] leading-none font-bold",
              selected
                ? "border-zinc-900 bg-zinc-900 text-white"
                : "border-zinc-200 bg-zinc-100 text-zinc-600",
            )}
          >
            {selected ? "✓" : "+"}
          </span>
        )}
      </span>

      {item.descripcion && (
        <span className="text-[11px] leading-snug font-medium text-zinc-600">
          {item.descripcion}
        </span>
      )}

      <span className="flex items-baseline gap-2">
        <span className="text-lg leading-none font-bold">
          {formatoMXN(precioSegunEstilo(item, estilo))}
        </span>
        <span className="text-xs font-medium text-zinc-600">· {item.duracionMin} min</span>
      </span>
    </button>
  );
}
