// TODO(backend): cambiar por /api/horarios y /api/bloqueos. Los turnos son horarios_trabajo por
// día de la semana; los descansos y ausencias, bloqueos_agenda. El horario de la sucursal se
// calcula de los turnos con horarioSucursal() de @mks/shared.
export {
  cambiarApertura,
  copiarHorario,
  crearBloqueo,
  guardarHorarioDia,
  obtenerBloqueos,
  obtenerDescansoActivo,
  obtenerHorarios,
  quitarBloqueo,
  revisarDescanso,
  tomarDescanso,
  terminarDescanso,
} from "./mock/horarios.mock";
