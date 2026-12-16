// TODO(backend): cambiar por /api/citas. La tablet pide las de hoy del barbero (sin canceladas);
// el dueño pide la agenda por día o semana, agenda citas y cambia su estado.
export {
  cambiarEstadoCita,
  crearCita,
  moverCita,
  obtenerAgendaDia,
  obtenerAgendaSemana,
  obtenerCitasDeHoy,
} from "./mock/citas.mock";
