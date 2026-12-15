import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useOwnerSession } from "@/features/admin/hooks/useOwnerSession";
import { Button } from "@/shared/components/Button";

/**
 * Deja pasar al panel solo con la sesión del dueño. Es para la pantalla: quien de verdad
 * protege los datos es la API, que responde 401 sin la cookie de sesión.
 */
export function RequireOwner({ children }: { children: ReactNode }) {
  const sesion = useOwnerSession();

  if (sesion.isPending) {
    return <div role="status" aria-label="Revisando la sesión" className="min-h-dvh bg-zinc-100" />;
  }
  if (sesion.isError) {
    return (
      <div role="alert" className="grid min-h-dvh place-items-center bg-zinc-100 p-4 text-center">
        <div className="flex flex-col items-center gap-4">
          <p className="font-semibold">No se pudo revisar la sesión. Revisa el internet.</p>
          <Button onClick={() => sesion.refetch()}>Reintentar</Button>
        </div>
      </div>
    );
  }
  if (!sesion.data) return <Navigate to="/admin/login" replace />;
  return children;
}
