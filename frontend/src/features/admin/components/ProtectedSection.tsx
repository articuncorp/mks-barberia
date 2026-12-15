import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { Icono } from "@/shared/components/Assets";
import { accesoProtegidoVigente, useOwnerSession } from "../hooks/useOwnerSession";
import { ProtectedAccessModal } from "../modals/ProtectedAccessModal";
import { SECCION_SIN_CANDADO } from "../navigation";

/**
 * Muestra la sección solo si la contraseña se escribió hace menos de MINUTOS_ACCESO_PROTEGIDO
 * (al iniciar sesión ya cuenta). Si no, la pide en un modal y oculta los datos mientras tanto.
 * La API debe revisar lo mismo; esto solo evita mostrar la pantalla.
 */
export function ProtectedSection({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const sesion = useOwnerSession();

  if (accesoProtegidoVigente(sesion.data)) return children;

  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
        <Icono nombre="candado" />
        <p className="text-sm font-semibold text-zinc-600">Esta sección pide la contraseña del dueño.</p>
      </div>
      <ProtectedAccessModal onCancel={() => navigate(SECCION_SIN_CANDADO)} />
    </>
  );
}
