import { ORDEN_SEMANA, type DiaSemana, type HorarioDia } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { NOMBRE_DIA_LARGO } from "../horarios";
import { useCopyScheduleDay } from "../hooks/useSchedules";

/** "Aplicar este horario a otros días": guarda el día en edición y lo copia a los elegidos. */
export function CopyScheduleModal({ horario, onClose }: { horario: HorarioDia; onClose: () => void }) {
  const copiar = useCopyScheduleDay();
  const otros = ORDEN_SEMANA.filter((dia) => dia !== horario.dia);
  const [destinos, setDestinos] = useState<DiaSemana[]>([]);
  const cambiar = (dia: DiaSemana) =>
    setDestinos(destinos.includes(dia) ? destinos.filter((otro) => otro !== dia) : [...destinos, dia]);

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (destinos.length === 0) return;
    copiar.mutate({ horario, destinos }, { onSuccess: onClose });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Aplicar a otros días"
      description={`Los días que elijas quedan igual que el ${NOMBRE_DIA_LARGO[horario.dia].toLowerCase()}: si abre y el turno de cada barbero.`}
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div role="group" aria-label="Días" className="flex flex-wrap gap-2">
          <ToggleButton selected={destinos.length === otros.length} onClick={() => setDestinos(destinos.length === otros.length ? [] : otros)}>
            Todos
          </ToggleButton>
          {otros.map((dia) => (
            <ToggleButton key={dia} selected={destinos.includes(dia)} onClick={() => cambiar(dia)}>
              {NOMBRE_DIA_LARGO[dia]}
            </ToggleButton>
          ))}
        </div>
        <FormError>{copiar.isError && (copiar.error instanceof Error ? copiar.error.message : "No se pudo aplicar.")}</FormError>
        <DialogActions onCancel={onClose} submitLabel="Aplicar" pendingLabel="Aplicando…" pending={copiar.isPending} disabled={destinos.length === 0} />
      </form>
    </Modal>
  );
}
