import { formatoMXN } from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { ChoiceButton } from "@/shared/components/ChoiceButton";
import { Modal } from "@/shared/components/Modal";
import { NumericKeypad } from "@/shared/components/NumericKeypad";

const PRESETS = [0, 2000, 5000];
const MAX_DIGITS = 4;

interface TipSelectorProps {
  /** En centavos. */
  value: number;
  onChange: (centavos: number) => void;
}

export function TipSelector({ value, onChange }: TipSelectorProps) {
  const [isKeypadOpen, setIsKeypadOpen] = useState(false);

  return (
    <section aria-label="Propina" className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold tracking-[0.77px] text-zinc-600">PROPINA · OPCIONAL</p>
        <p className="text-[13px] font-bold">{formatoMXN(value)}</p>
      </div>
      <div className="grid grid-cols-[1fr_1fr_1fr_2fr] gap-1.5">
        {PRESETS.map((preset) => (
          <ChoiceButton
            key={preset}
            selected={value === preset}
            onClick={() => onChange(preset)}
            className="gap-1 px-1 text-xs lg:gap-1.5 lg:text-[13px]"
          >
            {formatoMXN(preset)}
          </ChoiceButton>
        ))}
        <ChoiceButton
          selected={!PRESETS.includes(value)}
          onClick={() => setIsKeypadOpen(true)}
          className="gap-1 px-1 text-xs lg:gap-1.5 lg:text-[13px]"
        >
          Otro monto
        </ChoiceButton>
      </div>

      {isKeypadOpen && (
        <TipKeypadModal
          onClose={() => setIsKeypadOpen(false)}
          onApply={(centavos) => {
            onChange(centavos);
            setIsKeypadOpen(false);
          }}
        />
      )}
    </section>
  );
}

function TipKeypadModal({
  onClose,
  onApply,
}: {
  onClose: () => void;
  onApply: (centavos: number) => void;
}) {
  const [pesos, setPesos] = useState(0);

  return (
    <Modal
      eyebrow="Propina opcional"
      title="Otro monto de propina"
      onClose={onClose}
      className="max-w-[368px]"
    >
      <output className="rounded-xl bg-zinc-100 py-3 text-center text-3xl font-bold">
        {formatoMXN(pesos * 100)}
      </output>
      <NumericKeypad
        onDigit={(digit) =>
          setPesos((prev) => (String(prev).length < MAX_DIGITS ? prev * 10 + Number(digit) : prev))
        }
        onDelete={() => setPesos((prev) => Math.floor(prev / 10))}
        onCancel={onClose}
      />
      <Button onClick={() => onApply(pesos * 100)}>Aplicar propina</Button>
    </Modal>
  );
}
