import { cn } from "@/shared/lib/cn";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Para el lector de pantalla, p. ej. "Abrir el lunes". */
  label: string;
  disabled?: boolean;
}

/** Interruptor de encendido y apagado, como los de Horarios en Figma. */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-zinc-900" : "bg-zinc-300",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute size-[18px] rounded-full bg-white shadow transition-transform duration-150",
          checked ? "translate-x-[23px]" : "translate-x-[3px]",
        )}
      />
    </button>
  );
}
