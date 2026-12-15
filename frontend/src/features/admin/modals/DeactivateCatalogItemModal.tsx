import type { ItemCatalogoAdmin } from "@mks/shared";
import type { FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useSetCatalogItemActive } from "../hooks/useCatalog";

export function DeactivateCatalogItemModal({ item, onClose }: { item: ItemCatalogoAdmin; onClose: () => void }) {
  const desactivar = useSetCatalogItemActive();

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    desactivar.mutate({ id: item.id, activo: false }, { onSuccess: onClose });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Desactivar servicio o paquete"
      description="Dejará de aparecer en la tablet y en el bot. Su historial se conservará."
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <TextField label="Nombre" readOnly value={item.nombre} className="bg-zinc-50 text-zinc-600 hover:border-zinc-200" />
        <p className="text-xs font-medium text-zinc-600">
          Las citas que ya lo tienen agendado se quedan como están. Puedes reactivarlo en "Ver inactivos".
        </p>
        <FormError>{desactivar.isError && "No se pudo desactivar. Revisa el internet."}</FormError>
        <DialogActions onCancel={onClose} submitLabel="Desactivar" pendingLabel="Desactivando…" pending={desactivar.isPending} />
      </form>
    </Modal>
  );
}
