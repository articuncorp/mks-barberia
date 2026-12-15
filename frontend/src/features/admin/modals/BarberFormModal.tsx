import { LARGO_PIN, pinValido, type BarberoAdmin, type Turno } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useCreateBarber, useEditBarber } from "../hooks/useBarbers";
import { PinField } from "./PinField";

const TURNO_BARBERO: Turno = { inicio: "14:30", fin: "20:00" };

interface BarberFormModalProps {
  /** Sin barbero es alta; con barbero, edición. */
  barbero?: BarberoAdmin;
  onClose: () => void;
}

/**
 * Nuevo y editar barbero. El rol no se elige: el dueño es uno solo y entra con contraseña.
 * El PIN solo se pide al crear; después se cambia con "Restablecer PIN".
 */
export function BarberFormModal({ barbero, onClose }: BarberFormModalProps) {
  const esNuevo = !barbero;
  const [nombre, setNombre] = useState(barbero?.nombre ?? "");
  const [turno, setTurno] = useState<Turno>(barbero?.turno ?? TURNO_BARBERO);
  // Si su turno varía por día, solo se toca cuando el dueño cambia la entrada o la salida.
  const [turnoCambiado, setTurnoCambiado] = useState(false);
  const [pin, setPin] = useState("");
  const crear = useCreateBarber();
  const editar = useEditBarber();
  const guardando = crear.isPending || editar.isPending;

  const turnoInvertido = turno.fin <= turno.inicio;
  const completo = nombre.trim() !== "" && !turnoInvertido && (!esNuevo || pinValido(pin));

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (!completo) return;
    const conservarTurnos = barbero && !barbero.turno && !turnoCambiado;
    const datos = { nombre: nombre.trim(), turno: conservarTurnos ? null : turno };
    if (barbero) editar.mutate({ id: barbero.id, datos }, { onSuccess: onClose });
    else crear.mutate({ ...datos, pin }, { onSuccess: onClose });
  };

  const error = crear.error ?? editar.error;

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title={esNuevo ? "Nuevo barbero" : "Editar barbero"}
      description={esNuevo ? "Configura su perfil y el PIN para acceder al POS." : "Configura el perfil y su turno."}
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField
            label="Nombre"
            placeholder="Nombre del barbero"
            autoComplete="off"
            required
            autoFocus={esNuevo}
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
          />
          <TextField
            label="Rol"
            readOnly
            value={barbero?.rol === "dueno" ? "Dueño" : "Barbero"}
            className="bg-zinc-50 text-zinc-600 hover:border-zinc-200"
          />
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-[13px] font-semibold">Turno</legend>
            <div className="grid grid-cols-2 gap-2">
              <TextField
                label="Entrada"
                type="time"
                step={300}
                required
                value={turno.inicio}
                onChange={(event) => {
                  setTurno({ ...turno, inicio: event.target.value });
                  setTurnoCambiado(true);
                }}
              />
              <TextField
                label="Salida"
                type="time"
                step={300}
                required
                value={turno.fin}
                onChange={(event) => {
                  setTurno({ ...turno, fin: event.target.value });
                  setTurnoCambiado(true);
                }}
                aria-invalid={turnoInvertido}
              />
            </div>
            <p className="text-[11px] font-medium text-zinc-600">
              {barbero && !barbero.turno
                ? "Su turno cambia según el día. Si cambias la entrada o la salida, queda igual en todos los días que trabaja."
                : "Se aplica a todos los días que abre. Para cambiar un solo día, usa Horarios y bloqueos."}
            </p>
          </fieldset>
          {esNuevo && (
            <PinField label="PIN" placeholder={`${LARGO_PIN} dígitos`} value={pin} onChange={setPin} />
          )}
        </div>
        <FormError>
          {turnoInvertido ? "La salida debe ser después de la entrada." : error && "No se pudo guardar. Revisa el internet."}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Guardar barbero" pending={guardando} disabled={!completo} />
      </form>
    </Modal>
  );
}
