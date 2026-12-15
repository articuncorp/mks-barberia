// TODO(backend): cambiar por /api/comisiones. Cada regla es una fila de reglas_comision con su
// vigencia; el backend aplica la misma lógica de @mks/shared (agregarRegla, terminarExcepcion).
export {
  guardarReglaComision,
  obtenerReglasComision,
  quitarExcepcionComision,
} from "./mock/comisiones.mock";
