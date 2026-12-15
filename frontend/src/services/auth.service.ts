// TODO(backend): cambiar por /api/auth. El servidor valida y cuenta los intentos:
// PIN del barbero, login del dueño con cookie httpOnly y acceso protegido (step-up).
export { entrarConPin } from "./mock/barberos.mock";
export {
  cambiarContrasena,
  cerrarSesionDueno,
  confirmarAccesoProtegido,
  iniciarSesionDueno,
  obtenerSesionDueno,
} from "./mock/dueno.mock";
