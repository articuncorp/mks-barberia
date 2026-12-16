import { formatoMXN, validarMotivoAnulacion, type VentaRegistrada } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useVoidSale } from "../hooks/useSalesReview";

const SOLO_LECTURA = "bg-zinc-50 text-zinc-600 hover:border-zinc-200";

/** Anular venta: no se borra, se conserva con motivo y deja de contar en los totales. */
export function VoidSaleModal({ venta, onClose }: { venta: VentaRegistrada; onClose: () => void }) {
  const anular = useVoidSale();
  const [motivo, setMotivo] = useState("");
  const [intentado, setIntentado] = useState(false);
  const problema = validarMotivoAnulacion(motivo);

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    setIntentado(true);
    if (problema) return;
    anular.mutate({ id: venta.id, motivo }, { onSuccess: onClose });
  };

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Anular venta"
      description="La venta no se borra. Se conserva el historial y se excluye el monto de los totales."
    >
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField label="Folio" readOnly value={`${venta.folio} · ${formatoMXN(venta.totalCentavos)}`} className={SOLO_LECTURA} />
          <TextField
            label="Motivo de anulación *"
            placeholder="Escribe el motivo"
            autoComplete="off"
            autoFocus
            value={motivo}
            aria-invalid={intentado && problema !== null}
            onChange={(event) => setMotivo(event.target.value)}
          />
          <p className="text-[11px] font-medium text-zinc-600">El motivo es obligatorio para habilitar la confirmación.</p>
        </div>
        <FormError>{(intentado && problema) || anular.error?.message}</FormError>
        <DialogActions
          onCancel={onClose}
          submitLabel="Confirmar anulación"
          pendingLabel="Anulando…"
          disabled={problema !== null}
          pending={anular.isPending}
        />
      </form>
    </Modal>
  );
}
