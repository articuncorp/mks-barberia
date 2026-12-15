import {
  horarioSucursal,
  quienAbre,
  validarTurnos,
  type Bloqueo,
  type DiaSemana,
  type HorarioDia,
  type HorariosSemana,
} from "@mks/shared";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/shared/components/Button";
import { DataTable, type Column } from "@/shared/components/DataTable";
import { Modal } from "@/shared/components/Modal";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { Switch } from "@/shared/components/Switch";
import { cn } from "@/shared/lib/cn";
import { DialogActions } from "../components/DialogActions";
import { FormError } from "../components/FormError";
import { PageHeader } from "../components/PageHeader";
import { fechaHora, NOMBRE_DIA_LARGO, opcionesHora } from "../horarios";
import { useBlocks, useRemoveBlock, useSaveScheduleDay, useSchedules, useToggleOpenDay } from "../hooks/useSchedules";
import { BlockFormModal } from "../modals/BlockFormModal";
import { CopyScheduleModal } from "../modals/CopyScheduleModal";

type Dialogo = { tipo: "bloqueo" } | { tipo: "copiar"; horario: HorarioDia } | { tipo: "quitar"; bloqueo: Bloqueo };

const TURNO_NUEVO = { inicio: "14:30", fin: "20:00" };

export function SchedulesPage() {
  const horarios = useSchedules();
  const bloqueos = useBlocks();
  const apertura = useToggleOpenDay();
  const [seleccionado, setSeleccionado] = useState<DiaSemana>(1);
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const cerrar = () => setDialogo(null);

  const personal = horarios.data?.personal ?? [];
  const nombre = (id: string) => {
    const persona = personal.find((otra) => otra.id === id);
    return persona ? (persona.esDueno ? `${persona.nombre} (Dueño)` : persona.nombre) : id;
  };
  const diaActual = horarios.data?.dias.find(({ dia }) => dia === seleccionado);

  const columnasBloqueos: Column<Bloqueo>[] = [
    { header: "Barbero", strong: true, cell: (bloqueo) => nombre(bloqueo.barberoId) },
    { header: "Tipo", cell: (bloqueo) => (bloqueo.tipo === "descanso" ? "Descanso" : "Ausencia") },
    { header: "Inicio", cell: (bloqueo) => fechaHora(bloqueo.inicio) },
    { header: "Fin", cell: (bloqueo) => fechaHora(bloqueo.fin, bloqueo.inicio) },
    {
      header: "Estado",
      cell: (bloqueo) =>
        new Date(bloqueo.inicio).getTime() <= Date.now() ? <StatusBadge tone="strong">En curso</StatusBadge> : <StatusBadge>Programado</StatusBadge>,
    },
    { header: "Anotó", cell: (bloqueo) => <span className="text-zinc-600">{bloqueo.creadoPor}</span> },
    {
      header: "Acciones",
      cell: (bloqueo) => (
        <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "quitar", bloqueo })}>
          {new Date(bloqueo.inicio).getTime() <= Date.now() ? "Terminar" : "Quitar"}
        </Button>
      ),
    },
  ];

  return (
    <div className="mks-screen-transition flex flex-col gap-4">
      <PageHeader
        area="Disponibilidad"
        title="Horarios y bloqueos"
        description="Horario de atención, turnos del equipo y descansos."
      />

      <Tarjeta>
        <h2 className="text-base font-bold">Horario de apertura y turnos</h2>
        <p className="mt-1 text-xs font-medium text-zinc-600">
          La hora de apertura y cierre de la sucursal se ajusta automáticamente según el horario de los barberos asignados ese día.
        </p>

        {horarios.isPending ? (
          <div role="status" aria-label="Cargando horarios" className="mt-4 flex flex-col gap-2">
            {[0, 1, 2, 3, 4].map((index) => (
              <Skeleton key={index} className="h-11 w-full" />
            ))}
          </div>
        ) : horarios.isError ? (
          <div role="alert" className="flex flex-col items-center gap-4 py-10 text-center">
            <p className="font-semibold">No se pudieron cargar los horarios. Revisa el internet.</p>
            <Button onClick={() => horarios.refetch()}>Reintentar</Button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,320px)_1fr]">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between px-3 text-[11px] font-bold text-zinc-700">
                <span>DÍAS DE APERTURA</span>
                <span className="mr-14">SUCURSAL</span>
              </div>
              <ul className="flex flex-col gap-1">
                {horarios.data.dias.map((dia) => {
                  const horario = horarioSucursal(dia);
                  const elegido = dia.dia === seleccionado;
                  return (
                    <li
                      key={dia.dia}
                      className={cn(
                        "relative flex items-center rounded-lg border bg-white",
                        elegido ? "border-zinc-900" : "border-zinc-200",
                      )}
                    >
                      {elegido && <span aria-hidden className="absolute top-2 bottom-2 -left-px w-[3px] rounded-full bg-zinc-900" />}
                      <button
                        type="button"
                        aria-pressed={elegido}
                        onClick={() => setSeleccionado(dia.dia)}
                        className="flex flex-1 cursor-pointer flex-col items-start px-3 py-1.5 text-left"
                      >
                        <span className="text-[13px] font-bold">{NOMBRE_DIA_LARGO[dia.dia]}</span>
                        <span className="text-[11px] font-medium text-zinc-600">
                          {horario ? `${horario.inicio} – ${horario.fin}` : dia.abierto ? "Sin turnos" : "Cerrado"}
                        </span>
                      </button>
                      <span className="w-16 text-right text-xs font-semibold text-zinc-700">{dia.abierto ? "Abierto" : "Cerrado"}</span>
                      <span className="px-3">
                        <Switch
                          checked={dia.abierto}
                          label={`Abrir el ${NOMBRE_DIA_LARGO[dia.dia].toLowerCase()}`}
                          disabled={apertura.isPending}
                          onChange={(abierto) => apertura.mutate({ dia: dia.dia, abierto })}
                        />
                      </span>
                    </li>
                  );
                })}
              </ul>
              <FormError>{apertura.isError && (apertura.error instanceof Error ? apertura.error.message : "No se pudo cambiar.")}</FormError>
            </div>

            {diaActual && (
              <EditorDia
                key={diaActual.dia}
                horario={diaActual}
                personal={horarios.data.personal}
                nombre={nombre}
                onCopiar={(horario) => setDialogo({ tipo: "copiar", horario })}
              />
            )}
          </div>
        )}
      </Tarjeta>

      <Tarjeta>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold">Descansos y ausencias (inicio y fin)</h2>
          <Button size="xs" disabled={!horarios.data} onClick={() => setDialogo({ tipo: "bloqueo" })}>
            + Registrar descanso o ausencia
          </Button>
        </div>
        {bloqueos.isPending ? (
          <Skeleton className="mt-4 h-20 w-full" />
        ) : bloqueos.isError ? (
          <p role="alert" className="mt-4 text-sm font-semibold">
            No se pudieron cargar los bloqueos.{" "}
            <button type="button" className="cursor-pointer underline" onClick={() => bloqueos.refetch()}>
              Reintentar
            </button>
          </p>
        ) : bloqueos.data.length === 0 ? (
          <p className="mt-4 text-sm font-medium text-zinc-600">No hay descansos ni ausencias por venir.</p>
        ) : (
          <DataTable className="mt-4" label="Descansos y ausencias" columns={columnasBloqueos} rows={bloqueos.data} rowKey={({ id }) => id} />
        )}
        <p className="mt-3 text-xs font-medium text-zinc-600">
          Los barberos también pueden tomar un descanso desde la tablet, en su inicio. Esas horas no se ofrecen para citas.
        </p>
      </Tarjeta>

      {dialogo?.tipo === "bloqueo" && (
        <BlockFormModal personal={personal.map(({ id }) => ({ id, nombre: nombre(id) }))} onClose={cerrar} />
      )}
      {dialogo?.tipo === "copiar" && <CopyScheduleModal horario={dialogo.horario} onClose={cerrar} />}
      {dialogo?.tipo === "quitar" && <QuitarBloqueoModal bloqueo={dialogo.bloqueo} barbero={nombre(dialogo.bloqueo.barberoId)} onClose={cerrar} />}
    </div>
  );
}

function Tarjeta({ children }: { children: ReactNode }) {
  return <section className="rounded-xl border border-zinc-200 bg-white p-4">{children}</section>;
}

interface EditorDiaProps {
  horario: HorarioDia;
  personal: HorariosSemana["personal"];
  nombre: (id: string) => string;
  onCopiar: (horario: HorarioDia) => void;
}

/** "Turnos del jueves": el borrador se guarda con "Guardar cambios". */
function EditorDia({ horario, personal, nombre, onCopiar }: EditorDiaProps) {
  const guardar = useSaveScheduleDay();
  const [borrador, setBorrador] = useState(horario);
  const [origen, setOrigen] = useState(horario);
  const [intentado, setIntentado] = useState(false);
  // Si el día cambió desde el servidor (al guardar, abrir o copiar), el borrador arranca de nuevo.
  if (JSON.stringify(origen) !== JSON.stringify(horario)) {
    setOrigen(horario);
    setBorrador(horario);
  }
  const cambiado = JSON.stringify(borrador) !== JSON.stringify(horario);
  const problema = validarTurnos(borrador);
  const sucursal = horarioSucursal(borrador);
  const abre = quienAbre(borrador);
  const dia = NOMBRE_DIA_LARGO[horario.dia].toLowerCase();

  const cambiarTurno = (barberoId: string, turno: HorarioDia["turnos"][number]["turno"]) =>
    setBorrador({
      ...borrador,
      turnos: borrador.turnos.map((otro) => (otro.barberoId === barberoId ? { barberoId, turno } : otro)),
    });

  const enviar = (event: FormEvent) => {
    event.preventDefault();
    setIntentado(true);
    if (problema) return;
    guardar.mutate(borrador);
  };

  return (
    <form onSubmit={enviar} aria-label={`Turnos del ${dia}`} className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <h3 className="text-base font-bold">Turnos del {dia}</h3>
      <div className="rounded-lg bg-zinc-200/70 px-3 py-2">
        <p className="text-[10px] font-bold tracking-wide text-zinc-700">CÁLCULO AUTOMÁTICO · SOLO LECTURA</p>
        <p className="text-[13px] font-semibold">
          {!horario.abierto
            ? `La sucursal está cerrada los ${dia}. Ábrela en la lista para que se puedan agendar citas.`
            : sucursal
              ? `Horario de sucursal: ${sucursal.inicio} – ${sucursal.fin}${abre ? ` (inicio fijado por ${personal.find(({ id }) => id === abre)?.nombre ?? abre})` : ""}`
              : "Nadie trabaja este día: no se pueden agendar citas."}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[460px] border-separate border-spacing-y-1 text-left text-xs">
          <thead>
            <tr className="text-zinc-700">
              <th scope="col" className="px-3 font-bold">Barbero</th>
              <th scope="col" className="font-bold">Trabaja</th>
              <th scope="col" className="font-bold">Hora de inicio</th>
              <th scope="col" className="font-bold">Hora de fin</th>
            </tr>
          </thead>
          <tbody>
            {personal.map(({ id }) => {
              const turno = borrador.turnos.find((otro) => otro.barberoId === id)?.turno ?? null;
              return (
                <tr key={id} className="bg-white">
                  <th scope="row" className="rounded-l-lg border-y border-l border-zinc-200 px-3 py-2 text-[13px] font-semibold">
                    {nombre(id)}
                  </th>
                  <td className="border-y border-zinc-200 py-2">
                    <Switch
                      checked={turno !== null}
                      label={`${nombre(id)} trabaja el ${dia}`}
                      onChange={(trabaja) => cambiarTurno(id, trabaja ? (horario.turnos.find((otro) => otro.barberoId === id)?.turno ?? TURNO_NUEVO) : null)}
                    />
                  </td>
                  <td className="border-y border-zinc-200 py-2 pr-2">
                    <HoraSelect
                      label={`Inicio de ${nombre(id)}`}
                      value={turno?.inicio}
                      onChange={(inicio) => turno && cambiarTurno(id, { ...turno, inicio })}
                    />
                  </td>
                  <td className="rounded-r-lg border-y border-r border-zinc-200 py-2 pr-3">
                    <HoraSelect label={`Fin de ${nombre(id)}`} value={turno?.fin} onChange={(fin) => turno && cambiarTurno(id, { ...turno, fin })} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs font-medium text-zinc-600">
        {guardar.isSuccess && !cambiado ? "Cambios guardados." : cambiado ? "Tienes cambios sin guardar." : "Edita los turnos y guarda los cambios."}
      </p>
      <FormError>
        {(intentado && problema) || (guardar.isError && (guardar.error instanceof Error ? guardar.error.message : "No se pudo guardar."))}
      </FormError>
      <div className="flex flex-wrap justify-between gap-2">
        <Button
          variant="secondary"
          size="xs"
          disabled={problema !== null}
          onClick={() => onCopiar(borrador)}
        >
          Aplicar este horario a otros días
        </Button>
        <Button type="submit" size="xs" disabled={!cambiado || guardar.isPending}>
          {guardar.isPending ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

function HoraSelect({ label, value, onChange }: { label: string; value?: string; onChange: (hora: string) => void }) {
  return (
    <select
      aria-label={label}
      value={value ?? ""}
      disabled={!value}
      onChange={(event) => onChange(event.target.value)}
      className="h-10 w-full min-w-24 cursor-pointer rounded-lg border border-zinc-200 bg-white px-2 text-[13px] font-semibold disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-400"
    >
      {!value && <option value="">—</option>}
      {opcionesHora(value).map((hora) => (
        <option key={hora} value={hora}>
          {hora}
        </option>
      ))}
    </select>
  );
}

function QuitarBloqueoModal({ bloqueo, barbero, onClose }: { bloqueo: Bloqueo; barbero: string; onClose: () => void }) {
  const quitar = useRemoveBlock();
  const enCurso = new Date(bloqueo.inicio).getTime() <= Date.now();
  const tipo = bloqueo.tipo === "descanso" ? "descanso" : "ausencia";
  const enviar = (event: FormEvent) => {
    event.preventDefault();
    quitar.mutate(bloqueo.id, { onSuccess: onClose });
  };
  return (
    <Modal
      onClose={onClose}
      eyebrow="PANEL DE DUEÑO"
      title={enCurso ? `Terminar ${tipo}` : `Quitar ${tipo}`}
      description={
        enCurso
          ? `${barbero} queda disponible desde ahora. El registro se conserva con la hora real.`
          : `${barbero} vuelve a estar disponible de ${fechaHora(bloqueo.inicio)} a ${fechaHora(bloqueo.fin, bloqueo.inicio)}.`
      }
    >
      <form onSubmit={enviar} className="flex flex-col gap-4">
        <FormError>{quitar.isError && "No se pudo quitar. Revisa el internet."}</FormError>
        <DialogActions
          onCancel={onClose}
          submitLabel={enCurso ? "Terminar" : "Quitar"}
          pendingLabel={enCurso ? "Terminando…" : "Quitando…"}
          pending={quitar.isPending}
        />
      </form>
    </Modal>
  );
}
