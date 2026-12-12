import { cn } from "@/shared/lib/cn";

interface NumericKeypadProps {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  /** Con onCancel se agrega la tecla "Cancelar" (propina); sin él queda el hueco (PIN). */
  onCancel?: () => void;
  disabled?: boolean;
}

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function NumericKeypad({ onDigit, onDelete, onCancel, disabled }: NumericKeypadProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {DIGITS.map((digit) => (
        <Key key={digit} label={digit} onPress={() => onDigit(digit)} disabled={disabled} />
      ))}
      {onCancel ? <Key label="Cancelar" onPress={onCancel} disabled={disabled} /> : <div />}
      <Key label="0" onPress={() => onDigit("0")} disabled={disabled} />
      <Key label="Borrar" onPress={onDelete} disabled={disabled} />
    </div>
  );
}

function Key({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPress}
      className={cn(
        "flex h-[54px] cursor-pointer items-center justify-center rounded-xl border border-zinc-200 bg-white px-2 text-[15px] font-semibold text-zinc-900 transition-all duration-150 ease-out select-none",
        "enabled:hover:border-zinc-400 enabled:hover:bg-zinc-50 enabled:active:scale-[0.96] enabled:active:border-zinc-900 enabled:active:bg-zinc-100",
        "disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400",
      )}
    >
      {label}
    </button>
  );
}
