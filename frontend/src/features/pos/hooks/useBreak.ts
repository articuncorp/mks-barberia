import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { obtenerDescansoActivo, revisarDescanso, terminarDescanso, tomarDescanso } from "@/services/horarios.service";

export const DESCANSO_KEY = "descanso-barbero";

/** El descanso en curso del barbero; se vuelve a revisar cada minuto para quitarlo al terminar. */
export function useActiveBreak(barberoId: string) {
  return useQuery({
    queryKey: [DESCANSO_KEY, barberoId],
    queryFn: () => obtenerDescansoActivo(barberoId),
    refetchInterval: 60_000,
  });
}

/** Antes de confirmar: citas que quedarían encima. */
export function useBreakConflicts(barberoId: string, minutos: number | null) {
  return useQuery({
    queryKey: [DESCANSO_KEY, barberoId, "choques", minutos],
    queryFn: () => revisarDescanso(barberoId, minutos!),
    enabled: minutos !== null,
  });
}

function useBreakMutation<Variables>(mutationFn: (variables: Variables) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [DESCANSO_KEY] }),
        // El dueño lo ve en la agenda y en Horarios y bloqueos (claves de features/admin/hooks).
        queryClient.invalidateQueries({ queryKey: ["admin", "agenda"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "bloqueos"] }),
      ]),
  });
}

export function useTakeBreak(barberoId: string) {
  return useBreakMutation((minutos: number) => tomarDescanso(barberoId, minutos));
}

export function useEndBreak(barberoId: string) {
  return useBreakMutation(() => terminarDescanso(barberoId));
}
