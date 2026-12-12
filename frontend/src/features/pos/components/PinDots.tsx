import { LARGO_PIN } from "@mks/shared";
import { cn } from "@/shared/lib/cn";

export function PinDots({ filled, disabled }: { filled: number; disabled?: boolean }) {
  return (
    <div
      role="img"
      aria-label={`Dígitos ingresados: ${filled} de ${LARGO_PIN}`}
      className="flex items-center gap-3.5 py-1"
    >
      {Array.from({ length: LARGO_PIN }, (_, index) => (
        <span
          key={index}
          className={cn(
            "size-4 rounded-full border border-zinc-400 transition-all duration-200 ease-out",
            index < filled && "scale-110 border-white bg-white",
            disabled && "border-zinc-600 bg-zinc-700",
          )}
        />
      ))}
    </div>
  );
}
