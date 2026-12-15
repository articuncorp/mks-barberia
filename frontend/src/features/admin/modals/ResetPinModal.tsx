import { LARGO_PIN, pinValido, type BarberoAdmin } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useResetPin } from "../hooks/useBarbers";
import { PinField } from "./PinField";

/** Pone un PIN nuevo y, si estaba bloqueado, lo desbloquea. */
export function ResetPinModal({ barbero, onClose }: { barbero: BarberoAdmin; onClose: () => void }) {
  const [pin, setPin] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const restablecer = useResetPin();

  const noCoinciden = confirmacion.length === LARGO_PIN && confirmacion !== pin;
  const listo = pinValido(pin) && confirmacion === pin;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (listo) restablecer.mutate({ id: barbero.id, pin }, { onSuccess: onClose });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title={barbero.pinBloqueado ? "Desbloquear PIN" : "Restablecer PIN"}
      description="El barbero podrá volver a acceder al POS con su nuevo PIN."
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField label="Barbero" readOnly value={barbero.nombre} className="bg-zinc-50 text-zinc-600 hover:border-zinc-200" />
          <PinField label="Nuevo PIN" placeholder={`${LARGO_PIN} dígitos`} autoFocus value={pin} onChange={setPin} />
          <PinField
            label="Confirmar nuevo PIN"
            placeholder={`Repite los ${LARGO_PIN} dígitos`}
            value={confirmacion}
            onChange={setConfirmacion}
            aria-invalid={noCoinciden}
          />
        </div>
        <FormError>
          {noCoinciden ? "Los PIN no coinciden." : restablecer.isError && "No se pudo guardar. Revisa el internet."}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Guardar PIN" pending={restablecer.isPending} disabled={!listo} />
      </form>
    </Modal>
  );
}
