import type { BarberoAdmin } from "@mks/shared";
import type { FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useSetBarberActive } from "../hooks/useBarbers";

export function DeactivateBarberModal({ barbero, onClose }: { barbero: BarberoAdmin; onClose: () => void }) {
  const desactivar = useSetBarberActive();

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    desactivar.mutate({ id: barbero.id, activo: false }, { onSuccess: onClose });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Desactivar barbero"
      description="Dejará de aparecer en la tablet y en el bot. Su historial se conservará."
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <TextField label="Barbero" readOnly value={barbero.nombre} className="bg-zinc-50 text-zinc-600 hover:border-zinc-200" />
        {barbero.citasPendientes > 0 && (
          <p className="rounded-lg bg-zinc-100 p-3 text-xs font-semibold">
            Tiene {barbero.citasPendientes} {barbero.citasPendientes === 1 ? "cita pendiente" : "citas pendientes"}.
            Siguen en la agenda: muévelas a otro barbero o cancélalas.
          </p>
        )}
        <FormError>{desactivar.isError && "No se pudo desactivar. Revisa el internet."}</FormError>
        <DialogActions
          onCancel={onClose}
          submitLabel="Desactivar barbero"
          pendingLabel="Desactivando…"
          pending={desactivar.isPending}
        />
      </form>
    </Modal>
  );
}
