import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

interface ChoiceButtonProps extends ComponentProps<"button"> {
  selected: boolean;
}

/** Opción con punto, de las que solo se elige una. Agrupar con role="group" y aria-label. */
export function ChoiceButton({ selected, className, children, ...props }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "flex h-12 min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl border bg-white px-2 text-sm font-semibold whitespace-nowrap transition duration-150 ease-out active:scale-[0.98]",
        selected ? "border-zinc-900" : "border-zinc-200 hover:border-zinc-400",
        className,
      )}
      {...props}
    >
      <ChoiceDot selected={selected} />
      {children}
    </button>
  );
}

export function ChoiceDot({ selected }: { selected: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-3.5 shrink-0 place-items-center rounded-full border transition-colors duration-150",
        selected ? "border-zinc-900" : "border-zinc-400",
      )}
    >
      <span
        className={cn(
          "size-2 rounded-full bg-zinc-900 transition-transform duration-150 ease-out",
          selected ? "scale-100" : "scale-0",
        )}
      />
    </span>
  );
}
