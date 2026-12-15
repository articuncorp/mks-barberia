import { DURACIONES_DESCANSO, formatoHora } from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { ChoiceButton } from "@/shared/components/ChoiceButton";
import { Modal } from "@/shared/components/Modal";
import { useBreakConflicts, useTakeBreak } from "../hooks/useBreak";

/** "Tomar descanso" desde el inicio del barbero: empieza ahora y dura lo que elija. */
export function TakeBreakModal({ barberoId, onClose }: { barberoId: string; onClose: () => void }) {
  const [minutos, setMinutos] = useState<number | null>(null);
  const choques = useBreakConflicts(barberoId, minutos);
  const tomar = useTakeBreak(barberoId);

  return (
    <Modal
      eyebrow="Descanso"
      title="¿Cuánto tiempo vas a descansar?"
      description="Empieza ahora. Mientras dure, no se te agendan citas."
      onClose={onClose}
      className="max-w-[520px]"
    >
      <div className="flex flex-col gap-4">
        <div role="group" aria-label="Duración del descanso" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {DURACIONES_DESCANSO.map((opcion) => (
            <ChoiceButton key={opcion} selected={minutos === opcion} onClick={() => setMinutos(opcion)}>
              {opcion === 60 ? "1 hora" : `${opcion} min`}
            </ChoiceButton>
          ))}
        </div>

        {minutos !== null && choques.data && choques.data.length > 0 && (
          <div role="alert" className="rounded-xl border border-zinc-900 bg-zinc-50 p-3 text-[13px] font-medium">
            <p className="font-bold">Tienes citas en ese rato:</p>
            <ul className="mt-1">
              {choques.data.map((cita) => (
                <li key={cita.id}>
                  {cita.clienteNombre} a las {formatoHora(cita.inicio)}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-zinc-600">La cita se queda y el dueño la verá en la agenda.</p>
          </div>
        )}
        {tomar.isError && (
          <p role="alert" className="text-sm font-semibold">
            {tomar.error instanceof Error ? tomar.error.message : "No se pudo guardar. Revisa el internet."}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            disabled={minutos === null || choques.isFetching || tomar.isPending}
            onClick={() => minutos !== null && tomar.mutate(minutos, { onSuccess: onClose })}
          >
            {tomar.isPending ? "Guardando…" : "Tomar descanso"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
