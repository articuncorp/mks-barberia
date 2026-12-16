import {
  TOLERANCIA_MIN,
  apartaLugar,
  fechaEnCancun,
  formatoFechaLarga,
  formatoHora,
  puedeMarcarNoLlego,
  type BarberoEnAgenda,
  type CambioEstadoCita,
  type CitaAgenda,
} from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { Modal } from "@/shared/components/Modal";
import { TextField } from "@/shared/components/TextField";
import { useNow } from "@/shared/hooks/useNow";
import { NOMBRE_ESTADO_CITA, nombreEnAgenda } from "../agenda";
import { FormError } from "../components/FormError";
import { useChangeAppointmentStatus } from "../hooks/useAgenda";

const SOLO_LECTURA = "bg-zinc-50 text-zinc-600 hover:border-zinc-200";

interface AppointmentDetailModalProps {
  cita: CitaAgenda;
  barbero?: BarberoEnAgenda;
  onClose: () => void;
  /** Abre "Mover cita". */
  onMove: () => void;
}

/** Detalle de cita. Aquí, y no en la tablet, se marca "No llegó". */
export function AppointmentDetailModal({ cita, barbero, onClose, onMove }: AppointmentDetailModalProps) {
  const ahora = useNow();
  const cambiar = useChangeAppointmentStatus();
  const [confirmarCancelacion, setConfirmarCancelacion] = useState(false);

  const fecha = fechaEnCancun(new Date(cita.inicio));
  const activa = apartaLugar(cita);
  const yaEmpezo = ahora.getTime() >= new Date(cita.inicio).getTime();
  const noLlegoDisponible = puedeMarcarNoLlego(cita, ahora);
  const horaNoLlego = formatoHora(new Date(new Date(cita.inicio).getTime() + TOLERANCIA_MIN * 60_000).toISOString());

  const marcar = (estado: CambioEstadoCita) => cambiar.mutate({ id: cita.id, estado }, { onSuccess: onClose });

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Detalle de cita"
      description={`${formatoFechaLarga(fecha)} · ${formatoHora(cita.inicio)}–${formatoHora(cita.fin)}${barbero ? ` · ${nombreEnAgenda(barbero)}` : ""}`}
    >
      <div className="flex flex-col gap-2">
        <TextField label="Cliente" readOnly value={cita.clienteNombre} className={SOLO_LECTURA} />
        {cita.clienteTelefono && (
          <TextField label="Teléfono" readOnly value={cita.clienteTelefono} className={SOLO_LECTURA} />
        )}
        <TextField label="Servicio" readOnly value={cita.resumen} className={SOLO_LECTURA} />
        <TextField label="Estado" readOnly value={NOMBRE_ESTADO_CITA[cita.estado]} className={SOLO_LECTURA} />
      </div>

      <FormError>{cambiar.error?.message}</FormError>

      {confirmarCancelacion ? (
        <div className="flex flex-col gap-3 rounded-lg bg-zinc-100 p-3">
          <p className="text-[13px] font-semibold">¿Cancelar la cita de {cita.clienteNombre}? El horario queda libre.</p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="xs" onClick={() => setConfirmarCancelacion(false)}>
              No, volver
            </Button>
            <Button size="xs" disabled={cambiar.isPending} onClick={() => marcar("cancelada")}>
              {cambiar.isPending ? "Cancelando…" : "Sí, cancelar cita"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button variant="secondary" size="xs" className="w-full" onClick={onClose}>
            Cerrar
          </Button>
          {activa && (
            <>
              <Button
                size="xs"
                className="w-full"
                disabled={!yaEmpezo || cambiar.isPending}
                onClick={() => marcar("atendida")}
              >
                {yaEmpezo ? "Marcar atendida" : `Marcar atendida (desde las ${formatoHora(cita.inicio)})`}
              </Button>
              <Button
                variant="secondary"
                size="xs"
                className="w-full"
                disabled={!noLlegoDisponible || cambiar.isPending}
                onClick={() => marcar("no_llego")}
              >
                {noLlegoDisponible
                  ? `Marcar no llegó (pasaron los ${TOLERANCIA_MIN} min de tolerancia)`
                  : `Marcar no llegó (desde las ${horaNoLlego})`}
              </Button>
              {!cita.grupoId && (
                <Button variant="secondary" size="xs" className="w-full" disabled={cambiar.isPending} onClick={onMove}>
                  Mover a otra hora o barbero
                </Button>
              )}
              <Button
                variant="secondary"
                size="xs"
                className="w-full"
                disabled={cambiar.isPending}
                onClick={() => setConfirmarCancelacion(true)}
              >
                Cancelar cita
              </Button>
              <p className="text-[11px] font-medium text-zinc-600">
                Al cobrar la cita en la tablet se marca atendida sola.
              </p>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}
