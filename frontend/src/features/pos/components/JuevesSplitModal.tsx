import type { Barbero } from "@mks/shared";
import { Button } from "@/shared/components/Button";
import { ChoiceButton, ChoiceDot } from "@/shared/components/ChoiceButton";
import { Modal } from "@/shared/components/Modal";
import { cn } from "@/shared/lib/cn";

interface JuevesSplitModalProps {
  companeros: Barbero[];
  companeroId: string | null;
  onChange: (companeroId: string | null) => void;
  onClose: () => void;
}

export function JuevesSplitModal({
  companeros,
  companeroId,
  onChange,
  onClose,
}: JuevesSplitModalProps) {
  const isShared = companeroId !== null;
  const [primero] = companeros;

  return (
    <Modal
      eyebrow="Jueves de Amigos · 2 cortes"
      title="¿Quién realiza los dos cortes de esta promo?"
      onClose={onClose}
      className="max-w-[560px]"
    >
      <div role="group" aria-label="Reparto de los cortes" className="flex flex-col gap-3">
        <SplitOption
          selected={!isShared}
          onClick={() => onChange(null)}
          title="Solo yo (hago ambos cortes)"
          detail="100% de la comisión para ti"
        />
        {primero && (
          <SplitOption
            selected={isShared}
            onClick={() => onChange(companeroId ?? primero.id)}
            title="Compartir con otro barbero (1 corte cada uno)"
            detail="50% de la comisión para cada barbero"
          />
        )}
      </div>

      {isShared && (
        <div role="group" aria-label="Barbero que hizo el otro corte" className="flex flex-col gap-2">
          <p className="text-[13px] font-semibold">¿Quién hizo el otro corte?</p>
          <div className="grid grid-cols-2 gap-2">
            {companeros.map((barbero) => (
              <ChoiceButton
                key={barbero.id}
                selected={barbero.id === companeroId}
                onClick={() => onChange(barbero.id)}
              >
                {barbero.nombre}
              </ChoiceButton>
            ))}
          </div>
        </div>
      )}

      <Button size="sm" onClick={onClose} className="w-32 self-end text-sm">
        Listo
      </Button>
    </Modal>
  );
}

interface SplitOptionProps {
  selected: boolean;
  onClick: () => void;
  title: string;
  detail: string;
}

function SplitOption({ selected, onClick, title, detail }: SplitOptionProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition-colors duration-150",
        selected ? "border-zinc-900 bg-zinc-100" : "border-zinc-200 bg-white hover:border-zinc-400",
      )}
    >
      <ChoiceDot selected={selected} />
      <span className="flex flex-col gap-1">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs font-medium text-zinc-600">{detail}</span>
      </span>
    </button>
  );
}
