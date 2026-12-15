import { MIN_LARGO_CONTRASENA } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useChangePassword } from "../hooks/useBarbers";

const MENSAJES = {
  actual_incorrecta: "La contraseña actual no es correcta.",
  muy_corta: `La nueva contraseña debe tener al menos ${MIN_LARGO_CONTRASENA} caracteres.`,
  bloqueado: "La contraseña quedó bloqueada por intentos fallidos. Pide al equipo de soporte que la restablezca.",
};

export function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [guardada, setGuardada] = useState(false);
  const cambiar = useChangePassword();

  const corta = nueva.length > 0 && nueva.length < MIN_LARGO_CONTRASENA;
  const noCoinciden = confirmacion.length > 0 && confirmacion !== nueva;
  const listo = actual !== "" && nueva.length >= MIN_LARGO_CONTRASENA && confirmacion === nueva;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (!listo) return;
    cambiar.mutate(
      { actual, nueva },
      { onSuccess: (resultado) => (resultado.ok ? setGuardada(true) : setActual("")) },
    );
  };

  if (guardada) {
    return (
      <Modal onClose={onClose} eyebrow="PANEL DE DUEÑO" title="Contraseña actualizada" description="Usa la nueva contraseña la próxima vez que entres al panel.">
        <DialogDone onClose={onClose} />
      </Modal>
    );
  }

  const resultado = cambiar.data;
  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Cambiar mi contraseña (Dueño)"
      description="Usa tu contraseña actual para guardar una nueva."
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField
            label="Contraseña actual"
            type="password"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña"
            required
            autoFocus
            value={actual}
            onChange={(event) => setActual(event.target.value)}
          />
          <TextField
            label="Nueva contraseña"
            type="password"
            autoComplete="new-password"
            placeholder="Escribe una nueva contraseña"
            required
            value={nueva}
            onChange={(event) => setNueva(event.target.value)}
            aria-invalid={corta}
          />
          <TextField
            label="Confirmar nueva contraseña"
            type="password"
            autoComplete="new-password"
            placeholder="Repite la nueva contraseña"
            required
            value={confirmacion}
            onChange={(event) => setConfirmacion(event.target.value)}
            aria-invalid={noCoinciden}
          />
        </div>
        <FormError>
          {corta
            ? MENSAJES.muy_corta
            : noCoinciden
              ? "Las contraseñas nuevas no coinciden."
              : cambiar.isError
                ? "No se pudo guardar. Revisa el internet."
                : resultado && !resultado.ok && MENSAJES[resultado.motivo]}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Guardar contraseña" pending={cambiar.isPending} disabled={!listo} />
      </form>
    </Modal>
  );
}

function DialogDone({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex justify-end">
      <Button size="xs" onClick={onClose} autoFocus>
        Listo
      </Button>
    </div>
  );
}
