import {
  duracionDeCita,
  fechaEnCancun,
  formatoFechaLarga,
  formatoHora,
  horariosLibres,
  minutoDelDia,
  ocupadoEnAgenda,
  type CitaAgenda,
} from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { SelectField } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import { useNow } from "@/shared/hooks/useNow";
import { nombreEnAgenda } from "../agenda";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useAgendaDay, useMoveAppointment } from "../hooks/useAgenda";

interface MoveAppointmentModalProps {
  cita: CitaAgenda;
  onClose: () => void;
  /** Para llevar la agenda al día al que se movió. */
  onMoved?: (fecha: string) => void;
}

/** Mueve una cita a otra hora, otro día u otro barbero. Conserva su duración y su servicio. */
export function MoveAppointmentModal({ cita, onClose, onMoved }: MoveAppointmentModalProps) {
  const ahora = useNow();
  const hoy = fechaEnCancun(ahora);
  const fechaOriginal = fechaEnCancun(new Date(cita.inicio));
  const horaOriginal = formatoHora(cita.inicio);
  const duracion = duracionDeCita(cita);

  const [fecha, setFecha] = useState(fechaOriginal < hoy ? hoy : fechaOriginal);
  const [barberoId, setBarberoId] = useState(cita.barberoId);
  const [hora, setHora] = useState(horaOriginal);

  const agenda = useAgendaDay(fecha);
  const mover = useMoveAppointment();

  const dia = agenda.data?.fecha === fecha ? agenda.data : undefined;
  const barberos = dia?.barberos.filter(({ turno }) => turno) ?? [];
  const barbero = barberos.find(({ id }) => id === barberoId);
  const original = agenda.data?.barberos.find(({ id }) => id === cita.barberoId);

  const libres =
    dia && barbero
      ? horariosLibres({
          turno: barbero.turno,
          sucursal: dia.horarioSucursal,
          // Su propio lugar no cuenta: se puede recorrer unos minutos.
          ocupado: ocupadoEnAgenda(dia, barbero.id, cita.id),
          duracionMin: duracion,
          desdeMinuto: fecha === hoy ? minutoDelDia(ahora.toISOString()) : 0,
        })
      : [];
  const horaValida = libres.includes(hora) ? hora : "";
  const sinCambios = fecha === fechaOriginal && barberoId === cita.barberoId && horaValida === horaOriginal;
  const listo = Boolean(barbero && horaValida && !sinCambios);

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (!listo || !barbero) return;
    mover.mutate(
      { citaId: cita.id, barberoId: barbero.id, fecha, hora: horaValida },
      {
        onSuccess: () => {
          onMoved?.(fecha);
          onClose();
        },
      },
    );
  };

  let ayudaHora = "";
  if (!barbero) ayudaHora = "Elige un barbero que trabaje ese día.";
  else if (agenda.isPending) ayudaHora = "Buscando horas libres…";
  else if (libres.length === 0) ayudaHora = "No hay horas libres ese día. Prueba otra fecha u otro barbero.";

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Mover cita"
      description={`${cita.clienteNombre} · ${cita.resumen} · ${duracion} min. Agendada: ${formatoFechaLarga(fechaOriginal)}, ${horaOriginal}${original ? ` con ${nombreEnAgenda(original)}` : ""}.`}
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <TextField
              label="Fecha"
              type="date"
              required
              min={hoy}
              value={fecha}
              onChange={(event) => event.target.value && setFecha(event.target.value)}
            />
            <SelectField label="Barbero" required value={barbero ? barberoId : ""} onChange={(event) => setBarberoId(event.target.value)}>
              <option value="" disabled>
                Selecciona un barbero
              </option>
              {barberos.map((otro) => (
                <option key={otro.id} value={otro.id}>
                  {nombreEnAgenda(otro)} · {otro.turno?.inicio}–{otro.turno?.fin}
                </option>
              ))}
            </SelectField>
          </div>
          <SelectField label="Hora" required disabled={libres.length === 0} value={horaValida} onChange={(event) => setHora(event.target.value)}>
            <option value="" disabled>
              {libres.length === 0 ? "Sin horas libres" : "Selecciona la hora"}
            </option>
            {libres.map((libre) => (
              <option key={libre} value={libre}>
                {libre}
                {fecha === fechaOriginal && barberoId === cita.barberoId && libre === horaOriginal ? " (actual)" : ""}
              </option>
            ))}
          </SelectField>
          {ayudaHora && <p className="text-[11px] font-medium text-zinc-600">{ayudaHora}</p>}
          <p className="text-[11px] font-medium text-zinc-600">
            Avísale al cliente del cambio: por ahora el bot no manda avisos.
          </p>
        </div>
        <FormError>{mover.error?.message}</FormError>
        <DialogActions onCancel={onClose} submitLabel="Mover cita" pendingLabel="Moviendo…" disabled={!listo} pending={mover.isPending} />
      </form>
    </Modal>
  );
}
