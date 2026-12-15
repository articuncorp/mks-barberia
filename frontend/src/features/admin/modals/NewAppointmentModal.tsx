import {
  fechaEnCancun,
  horariosLibres,
  intervalosOcupados,
  minutoDelDia,
  type EstiloCorte,
} from "@mks/shared";
import { useState, type FormEvent } from "react";
import { Modal } from "@/shared/components/Modal";
import { SelectField } from "@/shared/components/SelectField";
import { TextField } from "@/shared/components/TextField";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { useNow } from "@/shared/hooks/useNow";
import { nombreEnAgenda } from "../agenda";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { useAgendaDay, useBookableCatalog, useCreateAppointment } from "../hooks/useAgenda";

interface NewAppointmentModalProps {
  /** Fecha y barbero que está viendo el dueño, para empezar con ellos. */
  fechaInicial: string;
  barberoInicial: string | null;
  onClose: () => void;
  onCreated?: (fecha: string) => void;
}

export function NewAppointmentModal({ fechaInicial, barberoInicial, onClose, onCreated }: NewAppointmentModalProps) {
  const ahora = useNow();
  const hoy = fechaEnCancun(ahora);
  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [itemId, setItemId] = useState("");
  const [estilo, setEstilo] = useState<EstiloCorte>("clasico");
  const [barberoId, setBarberoId] = useState(barberoInicial ?? "");
  const [fecha, setFecha] = useState(fechaInicial < hoy ? hoy : fechaInicial);
  const [hora, setHora] = useState("");

  const catalogo = useBookableCatalog();
  const agenda = useAgendaDay(fecha);
  const crear = useCreateAppointment();

  const item = catalogo.data?.find(({ id }) => id === itemId);
  const dia = agenda.data?.fecha === fecha ? agenda.data : undefined;
  const barberos = dia?.barberos.filter(({ turno }) => turno) ?? [];
  const barbero = barberos.find(({ id }) => id === barberoId);

  const libres =
    dia && item && barbero
      ? horariosLibres({
          turno: barbero.turno,
          sucursal: dia.horarioSucursal,
          ocupado: intervalosOcupados(dia.citas, barbero.id),
          duracionMin: item.duracionMin,
          desdeMinuto: fecha === hoy ? minutoDelDia(ahora.toISOString()) : 0,
        })
      : [];
  const horaValida = libres.includes(hora) ? hora : "";
  const telefonoValido = telefono === "" || /^\d{10}$/.test(telefono);
  const listo = cliente.trim() !== "" && item && barbero && horaValida && telefonoValido;

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    if (!listo) return;
    crear.mutate(
      {
        barberoId: barbero.id,
        fecha,
        hora: horaValida,
        clienteNombre: cliente.trim(),
        clienteTelefono: telefono || undefined,
        itemId: item.id,
        // Los cortes sueltos ya dicen su estilo; los paquetes lo toman del selector.
        estiloCorte: item.estiloCorte ?? estilo,
      },
      {
        onSuccess: () => {
          onCreated?.(fecha);
          onClose();
        },
      },
    );
  };

  const servicios = catalogo.data?.filter(({ tipo }) => tipo === "servicio") ?? [];
  const paquetes = catalogo.data?.filter(({ tipo }) => tipo === "paquete") ?? [];
  const sucursal = dia?.horarioSucursal;

  let ayudaHora = "";
  if (!item || !barbero) ayudaHora = "Elige servicio y barbero para ver las horas libres.";
  else if (agenda.isPending) ayudaHora = "Buscando horas libres…";
  else if (libres.length === 0) ayudaHora = "No hay horas libres ese día. Prueba otra fecha u otro barbero.";

  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title="Nueva cita"
      description={`Agenda en pasos de 5 minutos${sucursal ? `, de ${sucursal.inicio} a ${sucursal.fin}` : ""}.`}
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <TextField
            label="Cliente"
            placeholder="Nombre del cliente"
            autoComplete="off"
            required
            autoFocus
            value={cliente}
            onChange={(event) => setCliente(event.target.value)}
          />
          <TextField
            label="Teléfono (opcional)"
            placeholder="10 dígitos, para WhatsApp"
            inputMode="tel"
            autoComplete="off"
            value={telefono}
            onChange={(event) => setTelefono(event.target.value.replace(/\D/g, "").slice(0, 10))}
            aria-invalid={!telefonoValido}
          />
          <SelectField label="Servicio" required value={itemId} onChange={(event) => setItemId(event.target.value)}>
            <option value="" disabled>
              {catalogo.isPending ? "Cargando…" : "Selecciona el servicio o paquete"}
            </option>
            <optgroup label="Servicios">
              {servicios.map(({ id, nombre, duracionMin }) => (
                <option key={id} value={id}>
                  {nombre} · {duracionMin} min
                </option>
              ))}
            </optgroup>
            <optgroup label="Paquetes">
              {paquetes.map(({ id, nombreEnVenta, nombre, duracionMin }) => (
                <option key={id} value={id}>
                  {nombreEnVenta ?? nombre} · {duracionMin} min
                </option>
              ))}
            </optgroup>
          </SelectField>
          {item?.tipo === "paquete" && (
            <div className="flex flex-col gap-1">
              <span id="estilo-cita" className="text-[13px] font-semibold">
                Estilo de corte
              </span>
              <div role="group" aria-labelledby="estilo-cita" className="grid grid-cols-2 gap-2">
                <ToggleButton selected={estilo === "clasico"} onClick={() => setEstilo("clasico")}>
                  Clásico
                </ToggleButton>
                <ToggleButton selected={estilo === "fade"} onClick={() => setEstilo("fade")}>
                  Fade
                </ToggleButton>
              </div>
            </div>
          )}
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
          <SelectField
            label="Hora"
            required
            disabled={libres.length === 0}
            value={horaValida}
            onChange={(event) => setHora(event.target.value)}
          >
            <option value="" disabled>
              {libres.length === 0 ? "Sin horas libres" : "Selecciona la hora"}
            </option>
            {libres.map((libre) => (
              <option key={libre} value={libre}>
                {libre}
              </option>
            ))}
          </SelectField>
          {ayudaHora && <p className="text-[11px] font-medium text-zinc-600">{ayudaHora}</p>}
          <p className="text-[11px] font-medium text-zinc-600">
            Jueves de Amigos (dos citas ligadas) todavía no se agenda desde aquí.
          </p>
        </div>
        <FormError>
          {!telefonoValido ? "El teléfono debe tener 10 dígitos." : crear.error?.message}
        </FormError>
        <DialogActions onCancel={onClose} submitLabel="Guardar cita" disabled={!listo} pending={crear.isPending} />
      </form>
    </Modal>
  );
}
