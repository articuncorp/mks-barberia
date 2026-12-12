import { calcularDesglose, type VentaGuardada, type VentaNueva } from "@mks/shared";
import { esperarRed } from "./barberos.mock";
import { catalogo } from "./catalogo.mock";
import { citas, resumenes } from "./inicio.mock";

/** Hace de servidor mientras no existe la API. Se borra al conectar el backend. */

const guardadas = new Map<string, VentaGuardada>();

export async function guardarVenta(venta: VentaNueva): Promise<VentaGuardada> {
  await esperarRed();
  if (!navigator.onLine) throw new TypeError("Sin conexión");

  const repetida = guardadas.get(venta.id);
  if (repetida) return repetida;

  const desglose = calcularDesglose({
    items: catalogo.filter(({ id }) => venta.itemIds.includes(id)),
    estilo: venta.estiloCorte,
    propinaCentavos: venta.propinaCentavos,
    compartida: venta.companeroId !== null,
  });
  if (desglose.lineas.length === 0) throw new Error("La venta no tiene servicios");

  // Al compartir Jueves de Amigos, uno de los dos cortes queda a nombre del compañero.
  const promocion = desglose.lineas.find(({ item }) => item.tipo === "promocion");
  const ventaCompanero = venta.companeroId && promocion ? promocion.precioCentavos / 2 : 0;

  const propio = resumenes[venta.barberoId];
  if (propio) {
    propio.ventasHoyCentavos += desglose.subtotalCentavos - ventaCompanero;
    propio.serviciosHoy += desglose.lineas.length;
    propio.comisionSemanaCentavos += desglose.comisionCentavos;
  }
  const companero = venta.companeroId && ventaCompanero ? resumenes[venta.companeroId] : undefined;
  if (companero) {
    companero.ventasHoyCentavos += ventaCompanero;
    companero.serviciosHoy += 1;
    companero.comisionSemanaCentavos += desglose.comisionCompaneroCentavos;
  }

  const cita = citas[venta.barberoId]?.find(({ id }) => id === venta.citaId);
  if (cita) cita.estado = "atendida";

  const guardada: VentaGuardada = {
    id: venta.id,
    totalCentavos: desglose.totalCentavos,
    comisionCentavos: desglose.comisionCentavos,
    comisionCompaneroCentavos: desglose.comisionCompaneroCentavos,
  };
  guardadas.set(venta.id, guardada);
  return guardada;
}
