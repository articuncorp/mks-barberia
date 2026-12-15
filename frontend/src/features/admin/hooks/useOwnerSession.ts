import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ResultadoLogin, SesionDueno } from "@mks/shared";
import {
  cerrarSesionDueno,
  confirmarAccesoProtegido,
  iniciarSesionDueno,
  obtenerSesionDueno,
} from "@/services/auth.service";

export const SESION_DUENO_KEY = ["sesion-dueno"];

/** Todo lo que carga el panel cuelga de esta llave, para borrarlo junto al cerrar sesión. */
export const ADMIN_KEY = "admin";

export function useOwnerSession() {
  return useQuery({ queryKey: SESION_DUENO_KEY, queryFn: obtenerSesionDueno, staleTime: Infinity });
}

/** El acceso protegido sigue vigente: no hay que pedir la contraseña otra vez. */
export function accesoProtegidoVigente(sesion: SesionDueno | null | undefined) {
  return !!sesion && new Date(sesion.accesoProtegidoHasta).getTime() > Date.now();
}

function useGuardarSesion() {
  const queryClient = useQueryClient();
  return (resultado: ResultadoLogin) => {
    if (resultado.ok) queryClient.setQueryData(SESION_DUENO_KEY, resultado.sesion);
  };
}

export function useOwnerLogin() {
  const guardarSesion = useGuardarSesion();
  return useMutation({
    mutationFn: ({ usuario, contrasena }: { usuario: string; contrasena: string }) =>
      iniciarSesionDueno(usuario, contrasena),
    onSuccess: guardarSesion,
  });
}

export function useConfirmProtectedAccess() {
  const guardarSesion = useGuardarSesion();
  return useMutation({ mutationFn: confirmarAccesoProtegido, onSuccess: guardarSesion });
}

export function useOwnerLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cerrarSesionDueno,
    onSuccess: () => {
      queryClient.setQueryData(SESION_DUENO_KEY, null);
      // En una tablet compartida no se deben quedar los números del dueño en memoria.
      queryClient.removeQueries({ queryKey: [ADMIN_KEY] });
    },
  });
}
