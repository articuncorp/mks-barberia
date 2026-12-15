import { fechaEnCancun, formatoHora, isoEnCancun, type Cita, type TipoBloqueo } from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { SelectField } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { fechaHora } from "../horarios";
import { useCreateBlock } from "../hooks/useSchedules";

interface BlockFormModalProps {
  personal: { id: string; nombre: string }[];
  onClose: () => void;
}

/** "2026-12-15T16:00" del campo de fecha y hora → ISO de Cancún. */
const aIso = (valor: string) => (valor ? isoEnCancun(valor.slice(0, 10), valor.slice(11, 16)) : "");

/** El siguiente cuarto de hora desde ahora, para el valor inicial. */
function siguienteCuarto(minutosExtra = 0) {
  const ahora = new Date(Date.now() + minutosExtra * 60_000);
  const [h = 0, m = 0] = formatoHora(ahora.toISOString()).split(":").map(Number);
  const total = Math.ceil((h * 60 + m) / 15) * 15;
  const dia = total >= 24 * 60 ? fechaEnCancun(new Date(ahora.getTime() + 86_400_000)) : fechaEnCancun(ahora);
  const resto = total % (24 * 60);
  return `${dia}T${String(Math.floor(resto / 60)).padStart(2, "0")}:${String(resto % 60).padStart(2, "0")}`;
}

export function BlockFormModal({ personal, onClose }: BlockFormModalProps) {
  const crear = useCreateBlock();
  const [barberoId, setBarberoId] = useState("");
  const [tipo, setTipo] = useState<TipoBloqueo>("descanso");
  const [inicio, setInicio] = useState(() => siguienteCuarto());
  const [fin, setFin] = useState(() => siguienteCuarto(30));
  const [intentado, setIntentado] = useState(false);
  const [choques, setChoques] = useState<Cita[] | null>(null);

  const problema = !barberoId
    ? "Selecciona un barbero."
    : !inicio || !fin
      ? "Escribe el inicio y el fin."
      : new Date(aIso(fin)) <= new Date(aIso(inicio))
        ? "El fin debe ser después del inicio."
        : new Date(aIso(fin)).getTime() <= Date.now()
          ? "Ese intervalo ya pasó."
          : null;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    setIntentado(true);
    if (problema) return;
    crear.mutate(
      { barberoId, tipo, inicio: aIso(inicio), fin: aIso(fin) },
      { onSuccess: (resultado) => (resultado.choques.length > 0 ? setChoques(resultado.choques) : onClose()) },
    );
  };

  if (choques) {
    const nombre = personal.find(({ id }) => id === barberoId)?.nombre ?? "El barbero";
    return (
      <Modal onClose={onClose} eyebrow="PANEL DE DUEÑO" title="Bloqueo registrado" description={`${nombre} tiene citas en ese intervalo. Se quedan en la agenda: muévelas o avísale al cliente.`}>
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col gap-1.5">
            {choques.map((cita) => (
              <li key={cita.id} className="rounded-lg border border-zinc-200 px-3 py-2 text-[13px] font-semibold">
                {fechaHora(cita.inicio)} · {cita.clienteNombre}
                <span className="block text-xs font-medium text-zinc-600">{cita.resumen}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end">
            <Button size="xs" onClick={onClose}>
              Entendido
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Registrar descanso o ausencia"
      description="Bloquea las citas en el intervalo indicado."
    >
      <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
        <SelectField label="Barbero" value={barberoId} onChange={(event) => setBarberoId(event.target.value)} aria-invalid={intentado && !barberoId}>
          <option value="">Selecciona un barbero</option>
          {personal.map(({ id, nombre }) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </SelectField>
        <div role="group" aria-label="Tipo" className="flex gap-2">
          <ToggleButton selected={tipo === "descanso"} onClick={() => setTipo("descanso")}>
            Descanso
          </ToggleButton>
          <ToggleButton selected={tipo === "ausencia"} onClick={() => setTipo("ausencia")}>
            Ausencia
          </ToggleButton>
        </div>
        <TextField label="Inicio · fecha y hora" type="datetime-local" step={300} value={inicio} onChange={(event) => setInicio(event.target.value)} />
        <TextField
          label="Fin · fecha y hora"
          type="datetime-local"
          step={300}
          value={fin}
          aria-invalid={intentado && problema !== null && problema !== "Selecciona un barbero."}
          onChange={(event) => setFin(event.target.value)}
        />
        <p className="text-xs font-medium text-zinc-600">
          Esas horas ya no se ofrecen en "Nueva cita" ni en el bot. Si ya hay citas encima, te las mostramos al guardar.
        </p>
        <FormError>
          {(intentado && problema) || (crear.isError && (crear.error instanceof Error ? crear.error.message : "No se pudo guardar."))}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Registrar bloqueo" pendingLabel="Registrando…" pending={crear.isPending} />
      </form>
    </Modal>
  );
}
