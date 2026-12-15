import { useNavigate } from "react-router";
import { MarcaMks } from "@/shared/components/Assets";
import { Button } from "@/shared/components/Button";
import { useOwnerLogout, useOwnerSession } from "../hooks/useOwnerSession";

export function AdminTopBar() {
  const navigate = useNavigate();
  const sesion = useOwnerSession();
  const logout = useOwnerLogout();

  // Pasar al POS también cierra la sesión del dueño: en la tablet compartida, un barbero
  // no debe poder regresar al panel con el botón de atrás.
  const salir = (destino: string) =>
    logout.mutate(undefined, { onSuccess: () => navigate(destino, { replace: true }) });

  return (
    <header className="sticky top-0 z-30 flex h-[68px] w-full items-center gap-3 border-b border-zinc-200 bg-white px-4 md:gap-6 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <MarcaMks className="h-[54px] w-[56px]" />
        {/* Se vuelve selector cuando se contrate la segunda sucursal. */}
        <p className="hidden truncate rounded-lg bg-zinc-100 p-2 text-xs font-semibold text-zinc-600 sm:block">
          {sesion.data?.sucursal ?? "Sucursal Principal"}
        </p>
      </div>
      <Button
        variant="secondary"
        size="xs"
        disabled={logout.isPending}
        onClick={() => salir("/")}
      >
        <span className="md:hidden">Modo POS</span>
        <span className="hidden md:inline">Cambiar a modo Barbero (POS)</span>
      </Button>
      <Button variant="ghost" size="xs" disabled={logout.isPending} onClick={() => salir("/admin/login")}>
        Cerrar sesión
      </Button>
    </header>
  );
}
