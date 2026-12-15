import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BarberoFormulario } from "@mks/shared";
import { BARBEROS_KEY } from "@/features/pos/hooks/useBarberos";
import { cambiarContrasena } from "@/services/auth.service";
import {
  cambiarEstadoBarbero,
  crearBarbero,
  editarBarbero,
  obtenerPersonal,
  restablecerPin,
} from "@/services/barberos.service";
import { ADMIN_KEY } from "./useOwnerSession";

const PERSONAL_KEY = [ADMIN_KEY, "personal"];

export function useStaff() {
  return useQuery({ queryKey: PERSONAL_KEY, queryFn: obtenerPersonal });
}

/** Tras cada cambio se recarga la lista del dueño y la de la tablet. */
function useStaffMutation<Variables>(mutationFn: (variables: Variables) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: PERSONAL_KEY }),
        queryClient.invalidateQueries({ queryKey: BARBEROS_KEY }),
      ]),
  });
}

export function useCreateBarber() {
  return useStaffMutation((datos: BarberoFormulario & { pin: string }) => crearBarbero(datos));
}

export function useEditBarber() {
  return useStaffMutation(({ id, datos }: { id: string; datos: BarberoFormulario }) =>
    editarBarbero(id, datos),
  );
}

export function useResetPin() {
  return useStaffMutation(({ id, pin }: { id: string; pin: string }) => restablecerPin(id, pin));
}

export function useSetBarberActive() {
  return useStaffMutation(({ id, activo }: { id: string; activo: boolean }) =>
    cambiarEstadoBarbero(id, activo),
  );
}

export function useChangePassword() {
  return useMutation({
    mutationFn: ({ actual, nueva }: { actual: string; nueva: string }) => cambiarContrasena(actual, nueva),
  });
}
