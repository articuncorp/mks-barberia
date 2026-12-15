import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { DiaSemana, HorarioDia, NuevoBloqueo } from "@mks/shared";
import { DESCANSO_KEY } from "@/features/pos/hooks/useBreak";
import { INICIO_KEY } from "@/features/pos/hooks/useBarberHome";
import {
  cambiarApertura,
  copiarHorario,
  crearBloqueo,
  guardarHorarioDia,
  obtenerBloqueos,
  obtenerHorarios,
  quitarBloqueo,
} from "@/services/horarios.service";
import { ADMIN_KEY } from "./useOwnerSession";

const HORARIOS_KEY = [ADMIN_KEY, "horarios"];
export const BLOQUEOS_KEY = [ADMIN_KEY, "bloqueos"];

export function useSchedules() {
  return useQuery({ queryKey: HORARIOS_KEY, queryFn: obtenerHorarios });
}

export function useBlocks() {
  return useQuery({ queryKey: BLOQUEOS_KEY, queryFn: obtenerBloqueos });
}

/**
 * Un cambio de horario o de bloqueo mueve lo que se puede agendar: se recargan horarios,
 * bloqueos, la agenda, el turno que se ve en Barberos y el inicio de la tablet.
 */
function useScheduleMutation<Variables, Result = void>(mutationFn: (variables: Variables) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        [HORARIOS_KEY, BLOQUEOS_KEY, [ADMIN_KEY, "agenda"], [ADMIN_KEY, "personal"], [INICIO_KEY], [DESCANSO_KEY]].map(
          (queryKey) => queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}

export function useSaveScheduleDay() {
  return useScheduleMutation((horario: HorarioDia) => guardarHorarioDia(horario));
}

export function useToggleOpenDay() {
  return useScheduleMutation(({ dia, abierto }: { dia: DiaSemana; abierto: boolean }) => cambiarApertura(dia, abierto));
}

/** Guarda el día que se está editando y lo copia a los elegidos. */
export function useCopyScheduleDay() {
  return useScheduleMutation(async ({ horario, destinos }: { horario: HorarioDia; destinos: DiaSemana[] }) => {
    await guardarHorarioDia(horario);
    await copiarHorario(horario.dia, destinos);
  });
}

export function useCreateBlock() {
  return useScheduleMutation((nuevo: NuevoBloqueo) => crearBloqueo(nuevo));
}

export function useRemoveBlock() {
  return useScheduleMutation((id: string) => quitarBloqueo(id));
}
