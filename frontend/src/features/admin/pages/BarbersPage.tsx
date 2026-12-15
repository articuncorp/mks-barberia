import type { BarberoAdmin } from "@mks/shared";
import { useState } from "react";
import { Button } from "@/shared/components/Button";
import { DataTable, type Column } from "@/shared/components/DataTable";
import { Skeleton } from "@/shared/components/Skeleton";
import { StatusBadge } from "@/shared/components/StatusBadge";
import { ToggleButton } from "@/shared/components/ToggleButton";
import { PageHeader } from "../components/PageHeader";
import { useSetBarberActive, useStaff } from "../hooks/useBarbers";
import { BarberFormModal } from "../modals/BarberFormModal";
import { ChangePasswordModal } from "../modals/ChangePasswordModal";
import { DeactivateBarberModal } from "../modals/DeactivateBarberModal";
import { ResetPinModal } from "../modals/ResetPinModal";

type Dialogo =
  | { tipo: "nuevo" }
  | { tipo: "editar" | "pin" | "desactivar"; barbero: BarberoAdmin }
  | { tipo: "contrasena" };

export function BarbersPage() {
  const personal = useStaff();
  const reactivar = useSetBarberActive();
  const [pestana, setPestana] = useState<"activos" | "desactivados">("activos");
  const [dialogo, setDialogo] = useState<Dialogo | null>(null);
  const cerrar = () => setDialogo(null);

  const filas = personal.data?.filter(({ activo }) => activo === (pestana === "activos")) ?? [];

  const columnas: Column<BarberoAdmin>[] = [
    { header: "Barbero", strong: true, cell: (b) => (b.rol === "dueno" ? `${b.nombre} (Dueño)` : b.nombre) },
    { header: "Rol", cell: (b) => (b.rol === "dueno" ? "Dueño" : "Barbero") },
    { header: "Turno", cell: (b) => (b.turno ? `${b.turno.inicio}–${b.turno.fin}` : "Varía por día") },
    {
      header: "Estado",
      cell: (b) => <StatusBadge tone={b.activo ? "soft" : "outline"}>{b.activo ? "Activo" : "Desactivado"}</StatusBadge>,
    },
    {
      header: "PIN",
      cell: (b) =>
        !b.activo ? (
          "—"
        ) : b.pinBloqueado ? (
          <StatusBadge tone="strong">PIN bloqueado (5 intentos)</StatusBadge>
        ) : (
          <StatusBadge>PIN activo</StatusBadge>
        ),
    },
    {
      header: "Acciones",
      cell: (b) =>
        b.activo ? (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "editar", barbero: b })}>
              Editar
            </Button>
            <Button
              variant={b.pinBloqueado ? "primary" : "secondary"}
              size="xs"
              className="px-2"
              onClick={() => setDialogo({ tipo: "pin", barbero: b })}
            >
              {b.pinBloqueado ? "Desbloquear PIN" : "Restablecer PIN"}
            </Button>
            {/* El dueño no se puede desactivar a sí mismo. */}
            {b.rol !== "dueno" && (
              <Button variant="ghost" size="xs" className="px-2" onClick={() => setDialogo({ tipo: "desactivar", barbero: b })}>
                Desactivar barbero
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="xs"
              className="px-2"
              disabled={reactivar.isPending}
              onClick={() => reactivar.mutate({ id: b.id, activo: true })}
            >
              Reactivar
            </Button>
            <span className="text-xs font-medium text-zinc-600">Historial conservado</span>
          </div>
        ),
    },
  ];

  return (
    <div className="mks-screen-transition flex flex-col gap-4">
      <PageHeader area="Personal" title="Barberos" description="Administra perfiles, turnos y PIN de acceso al POS." />

      <div className="flex flex-wrap gap-2">
        <Button size="xs" onClick={() => setDialogo({ tipo: "nuevo" })}>
          + Nuevo barbero
        </Button>
        <Button variant="secondary" size="xs" onClick={() => setDialogo({ tipo: "contrasena" })}>
          Cambiar mi contraseña (Dueño)
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Mostrar" className="flex gap-2">
          <ToggleButton selected={pestana === "activos"} onClick={() => setPestana("activos")}>
            Activos
          </ToggleButton>
          <ToggleButton selected={pestana === "desactivados"} onClick={() => setPestana("desactivados")}>
            Desactivados
          </ToggleButton>
        </div>

        {personal.isPending ? (
          <div role="status" aria-label="Cargando barberos" className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : personal.isError ? (
          <div role="alert" className="flex flex-col items-center gap-4 py-12 text-center">
            <p className="font-semibold">No se pudo cargar el personal. Revisa el internet.</p>
            <Button onClick={() => personal.refetch()}>Reintentar</Button>
          </div>
        ) : filas.length === 0 ? (
          <p className="rounded-xl border border-zinc-200 bg-white p-6 text-center text-sm font-medium text-zinc-600">
            {pestana === "activos" ? "No hay barberos activos." : "No hay barberos desactivados."}
          </p>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-3">
            <DataTable label={pestana === "activos" ? "Personal activo" : "Personal desactivado"} columns={columnas} rows={filas} rowKey={(b) => b.id} />
          </div>
        )}

        <p className="text-xs font-medium text-zinc-600">Desactivar un perfil nunca elimina sus ventas ni su historial.</p>
      </div>

      {dialogo?.tipo === "nuevo" && <BarberFormModal onClose={cerrar} />}
      {dialogo?.tipo === "editar" && <BarberFormModal barbero={dialogo.barbero} onClose={cerrar} />}
      {dialogo?.tipo === "pin" && <ResetPinModal barbero={dialogo.barbero} onClose={cerrar} />}
      {dialogo?.tipo === "desactivar" && <DeactivateBarberModal barbero={dialogo.barbero} onClose={cerrar} />}
      {dialogo?.tipo === "contrasena" && <ChangePasswordModal onClose={cerrar} />}
    </div>
  );
}
