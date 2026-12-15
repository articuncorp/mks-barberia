import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

interface ToggleButtonProps extends ComponentProps<"button"> {
  selected: boolean;
}

/** Botón de filtro o pestaña del panel del dueño: negro el elegido, blanco los demás. */
export function ToggleButton({ selected, className, ...props }: ToggleButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "flex h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-lg border px-3 text-[13px] font-semibold whitespace-nowrap transition duration-150 ease-out active:scale-[0.98]",
        selected
          ? "border-zinc-900 bg-zinc-900 text-white"
          : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400",
        className,
      )}
      {...props}
    />
  );
}
