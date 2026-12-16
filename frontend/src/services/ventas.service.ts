// TODO(backend): cambiar por /api/ventas. La tablet hace POST con la venta sin montos y el servidor
// los recalcula con @mks/shared. El dueño lista, anula (con motivo) y asigna regla a las de $0.
export {
  anularVenta,
  asignarReglaVenta,
  guardarVenta,
  obtenerVentas,
  obtenerVentasPorRevisar,
} from "./mock/ventas.mock";
