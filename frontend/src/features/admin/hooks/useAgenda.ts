import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { lunesDe, type CambioEstadoCita, type MovimientoCita, type NuevaCita } from "@mks/shared";
import { INICIO_KEY } from "@/features/pos/hooks/useBarberHome";
import { obtenerCatalogo } from "@/services/catalogo.service";
import {
  cambiarEstadoCita,
  crearCita,
  moverCita,
  obtenerAgendaDia,
  obtenerAgendaSemana,
} from "@/services/citas.service";
import { ADMIN_KEY } from "./useOwnerSession";

const AGENDA_KEY = [ADMIN_KEY, "agenda"];

export function useAgendaDay(fecha: string, enabled = true) {
  return useQuery({
    queryKey: [...AGENDA_KEY, "dia", fecha],
    queryFn: () => obtenerAgendaDia(fecha),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useAgendaWeek(fecha: string, enabled = true) {
  const lunes = lunesDe(fecha);
  return useQuery({
    queryKey: [...AGENDA_KEY, "semana", lunes],
    queryFn: () => obtenerAgendaSemana(lunes),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Servicios y paquetes que se pueden agendar. */
export function useBookableCatalog() {
  return useQuery({
    queryKey: [ADMIN_KEY, "catalogo-agenda"],
    // TODO(backend): el catálogo del dueño (sin comisión por barbero).
    queryFn: () => obtenerCatalogo(""),
    select: (items) => items.filter(({ tipo }) => tipo !== "promocion"),
  });
}

/** Tras cada cambio se recarga la agenda y el inicio de los barberos en la tablet. */
function useAgendaMutation<Variables, Result>(mutationFn: (variables: Variables) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: AGENDA_KEY }),
        queryClient.invalidateQueries({ queryKey: [INICIO_KEY] }),
      ]),
  });
}

export function useCreateAppointment() {
  return useAgendaMutation((nueva: NuevaCita) => crearCita(nueva));
}

export function useMoveAppointment() {
  return useAgendaMutation((movimiento: MovimientoCita) => moverCita(movimiento));
}

export function useChangeAppointmentStatus() {
  return useAgendaMutation(({ id, estado }: { id: string; estado: CambioEstadoCita }) =>
    cambiarEstadoCita(id, estado),
  );
}
