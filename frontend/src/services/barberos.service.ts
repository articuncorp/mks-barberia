// TODO(backend): cambiar por /api/barberos. La tablet recibe solo los activos;
// el dueño recibe a todos y puede darlos de alta, editarlos, cambiar su PIN o desactivarlos.
export {
  cambiarEstadoBarbero,
  crearBarbero,
  editarBarbero,
  obtenerBarberos,
  obtenerPersonal,
  restablecerPin,
} from "./mock/barberos.mock";
