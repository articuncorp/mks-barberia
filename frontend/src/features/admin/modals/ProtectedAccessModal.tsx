import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { useConfirmProtectedAccess } from "../hooks/useOwnerSession";

/** Pide otra vez la contraseña del dueño antes de mostrar reportes o ventas anuladas. */
export function ProtectedAccessModal({ onCancel }: { onCancel: () => void }) {
  const [contrasena, setContrasena] = useState("");
  const confirmar = useConfirmProtectedAccess();
  const resultado = confirmar.data;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    confirmar.mutate(contrasena, { onSuccess: (r) => !r.ok && setContrasena("") });
  };

  const error = confirmar.isError
    ? "No se pudo confirmar. Revisa el internet."
    : resultado && !resultado.ok
      ? resultado.bloqueado
        ? "La contraseña quedó bloqueada por intentos fallidos. Pide al equipo de soporte que la restablezca."
        : `Contraseña incorrecta. Te quedan ${resultado.intentosRestantes} intentos.`
      : null;

  return (
    <Modal
      onClose={onCancel}
      eyebrow="PANEL DE DUEÑO"
      title="Acceso protegido"
      description="Vuelve a escribir la contraseña del dueño para continuar."
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <TextField
          label="Contraseña del dueño"
          type="password"
          autoComplete="current-password"
          placeholder="Escribe tu contraseña"
          autoFocus
          value={contrasena}
          onChange={(event) => setContrasena(event.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? "acceso-protegido-error" : undefined}
        />
        {error && (
          <p id="acceso-protegido-error" role="alert" className="text-xs font-semibold">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="secondary" size="xs" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" size="xs" disabled={!contrasena || confirmar.isPending}>
            {confirmar.isPending ? "Confirmando…" : "Confirmar acceso"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
