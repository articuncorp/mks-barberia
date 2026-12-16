import {
  asignarReglaAVenta,
  calcularDesglose,
  estaPorRevisar,
  fechaEnCancun,
  formatoFolio,
  isoEnCancun,
  lunesDe,
  sumarDias,
  validarMotivoAnulacion,
  type EstiloCorte,
  type LineaRegistrada,
  type MetodoPago,
  type ReglaComision,
  type VentaGuardada,
  type VentaNueva,
  type VentaRegistrada,
} from "@mks/shared";
import { catalogo } from "./catalogo.mock";
import { marcarAtendida } from "./citas.mock";
import { reglaParaBarbero } from "./comisiones.mock";
import { resumenes } from "./inicio.mock";
import { esperarRed } from "./red.mock";

/** Hace de servidor mientras no existe la API. Se borra al conectar el backend. */

const QUIEN = "Carlos (Dueño)";
const SIN_REGLA: ReglaComision = { tipo: "porcentaje", porcentaje: 0 };

let ventas: VentaRegistrada[] | null = null;
let siguienteFolio = 240;

interface DatosVenta {
  id: string;
  barberoId: string;
  companeroId: string | null;
  citaId: string | null;
  creadaEn: string;
  metodoPago: MetodoPago;
  propinaCentavos: number;
  itemIds: string[];
  estilo: EstiloCorte;
}

/** Calcula y congela los montos, como hará el servidor. Sin regla, la línea va en $0 y queda por revisar. */
function registrar(datos: DatosVenta, reglaDe: (itemId: string) => ReglaComision | null): VentaRegistrada {
  const items = datos.itemIds.flatMap((itemId) => catalogo.find(({ id }) => id === itemId) ?? []);
  const reglas = items.map(({ id }) => reglaDe(id));
  const desglose = calcularDesglose({
    items: items.map((item, index) => ({ ...item, comision: reglas[index] ?? SIN_REGLA })),
    estilo: datos.estilo,
    propinaCentavos: datos.propinaCentavos,
    compartida: datos.companeroId !== null,
  });
  if (desglose.lineas.length === 0) throw new Error("La venta no tiene servicios");

  const lineas: LineaRegistrada[] = desglose.lineas.map((linea, index) => ({
    itemId: linea.item.id,
    nombre: linea.item.nombreEnVenta ?? linea.item.nombre,
    tipo: linea.item.tipo,
    precioCentavos: linea.precioCentavos,
    comisionCentavos: linea.comisionCentavos,
    comisionCompaneroCentavos: linea.comisionCompaneroCentavos,
    regla: reglas[index] ?? null,
  }));
  return {
    id: datos.id,
    folio: formatoFolio(siguienteFolio++),
    barberoId: datos.barberoId,
    companeroId: datos.companeroId,
    citaId: datos.citaId,
    creadaEn: datos.creadaEn,
    metodoPago: datos.metodoPago,
    propinaCentavos: datos.propinaCentavos,
    lineas,
    subtotalCentavos: desglose.subtotalCentavos,
    totalCentavos: desglose.totalCentavos,
    comisionCentavos: desglose.comisionCentavos,
    comisionCompaneroCentavos: desglose.comisionCompaneroCentavos,
    requiereRevision: lineas.some(({ regla }) => regla === null),
    revisada: null,
    anulada: null,
  };
}

/** Ventas de los últimos días. Las dos "por revisar" son las de Figma (MKS-0246 y MKS-0248). */
function semilla(): VentaRegistrada[] {
  const hoy = fechaEnCancun(new Date());
  const hace = (dias: number, hora: string) => isoEnCancun(sumarDias(hoy, -dias), hora);
  const venta = (
    barberoId: string,
    creadaEn: string,
    itemIds: string[],
    metodoPago: MetodoPago,
    { estilo = "clasico" as EstiloCorte, propina = 0, sinRegla = false } = {},
  ) =>
    registrar(
      {
        id: `venta-${siguienteFolio}`,
        barberoId,
        companeroId: null,
        citaId: null,
        creadaEn,
        metodoPago,
        propinaCentavos: propina * 100,
        itemIds,
        estilo,
      },
      (itemId) => (sinRegla ? null : reglaParaBarbero(itemId, barberoId, fechaEnCancun(new Date(creadaEn)))),
    );

  const lista = [
    venta("carlos", hace(3, "11:30"), ["corte-fade", "delineado-barba"], "efectivo", { estilo: "fade", propina: 50 }),
    venta("mateo", hace(3, "15:00"), ["vip"], "tarjeta", { estilo: "fade" }),
    venta("diego", hace(3, "17:10"), ["corte-clasico"], "transferencia", { propina: 20 }),
    venta("carlos", hace(2, "12:40"), ["selecto-barba"], "efectivo"),
    venta("mateo", hace(2, "16:00"), ["corte-fade", "afeitado"], "efectivo", { estilo: "fade", propina: 30 }),
    venta("diego", hace(2, "18:20"), ["corte-clasico"], "efectivo"),
    venta("mateo", hace(1, "16:15"), ["limpieza-profunda"], "efectivo", { sinRegla: true }),
    venta("diego", hace(1, "16:50"), ["corte-fade"], "tarjeta", { estilo: "fade" }),
    venta("diego", hace(1, "17:40"), ["jueves-amigos"], "efectivo", { sinRegla: true }),
    venta("mateo", hace(1, "18:30"), ["tradicional"], "transferencia", { estilo: "fade", propina: 20 }),
  ];
  const anulada = lista[5]!;
  anulada.anulada = { en: hace(2, "18:35"), por: QUIEN, motivo: "Se registró dos veces" };
  return lista;
}

function todas(): VentaRegistrada[] {
  ventas ??= semilla();
  return ventas;
}

const copia = (venta: VentaRegistrada): VentaRegistrada => structuredClone(venta);
const masReciente = (a: VentaRegistrada, b: VentaRegistrada) => b.creadaEn.localeCompare(a.creadaEn);
const fechaDe = (venta: VentaRegistrada) => fechaEnCancun(new Date(venta.creadaEn));

/** Cuánto le toca a cada barbero de una venta (el compañero de Jueves se lleva un corte). */
export function aportesDeVenta(venta: VentaRegistrada) {
  const promocion = venta.lineas.find(({ tipo }) => tipo === "promocion");
  const parteCompanero = venta.companeroId && promocion ? promocion.precioCentavos / 2 : 0;
  const aportes = [
    {
      barberoId: venta.barberoId,
      cobradoCentavos: venta.subtotalCentavos - parteCompanero,
      comisionCentavos: venta.comisionCentavos,
      propinasCentavos: venta.propinaCentavos,
      servicios: venta.lineas.length,
    },
  ];
  if (venta.companeroId && parteCompanero) {
    aportes.push({
      barberoId: venta.companeroId,
      cobradoCentavos: parteCompanero,
      comisionCentavos: venta.comisionCompaneroCentavos,
      propinasCentavos: 0,
      servicios: 1,
    });
  }
  return aportes;
}

/** Suma (o resta, con -1) la venta al inicio de cada barbero en la tablet. */
function ajustarInicio(venta: VentaRegistrada, signo: 1 | -1, { soloComision = false } = {}) {
  const hoy = fechaEnCancun(new Date());
  const fecha = fechaDe(venta);
  for (const aporte of aportesDeVenta(venta)) {
    const resumen = resumenes[aporte.barberoId];
    if (!resumen) continue;
    if (!soloComision && fecha === hoy) {
      resumen.ventasHoyCentavos += signo * aporte.cobradoCentavos;
      resumen.serviciosHoy += signo * aporte.servicios;
    }
    if (lunesDe(fecha) === lunesDe(hoy)) resumen.comisionSemanaCentavos += signo * aporte.comisionCentavos;
  }
}

/** Para Reportes: las que cuentan (no anuladas) entre dos fechas, inclusive. */
export function ventasQueCuentan(desde: string, hasta: string): VentaRegistrada[] {
  return todas().filter((venta) => !venta.anulada && fechaDe(venta) >= desde && fechaDe(venta) <= hasta);
}

export async function guardarVenta(nueva: VentaNueva): Promise<VentaGuardada> {
  await esperarRed();
  if (!navigator.onLine) throw new TypeError("Sin conexión");

  // Si la tablet reenvía una venta que ya llegó, se devuelve la misma.
  let venta = todas().find(({ id }) => id === nueva.id);
  if (!venta) {
    venta = registrar(
      {
        id: nueva.id,
        barberoId: nueva.barberoId,
        companeroId: nueva.companeroId,
        citaId: nueva.citaId,
        creadaEn: nueva.creadaEnDispositivo,
        metodoPago: nueva.metodoPago,
        propinaCentavos: nueva.propinaCentavos,
        itemIds: nueva.itemIds,
        estilo: nueva.estiloCorte,
      },
      (itemId) => reglaParaBarbero(itemId, nueva.barberoId),
    );
    todas().push(venta);
    ajustarInicio(venta, 1);
    if (nueva.citaId) marcarAtendida(nueva.citaId);
  }

  return {
    id: venta.id,
    totalCentavos: venta.totalCentavos,
    comisionCentavos: venta.comisionCentavos,
    comisionCompaneroCentavos: venta.comisionCompaneroCentavos,
  };
}

/** Todas las del periodo, anuladas incluidas, de la más reciente a la más vieja. */
export async function obtenerVentas(desde: string, hasta: string): Promise<VentaRegistrada[]> {
  await esperarRed();
  return todas()
    .filter((venta) => fechaDe(venta) >= desde && fechaDe(venta) <= hasta)
    .sort(masReciente)
    .map(copia);
}

/** Las que se guardaron con comisión $0 por falta de regla y nadie ha revisado (de cualquier fecha). */
export async function obtenerVentasPorRevisar(): Promise<VentaRegistrada[]> {
  await esperarRed();
  return todas().filter(estaPorRevisar).sort(masReciente).map(copia);
}

export async function anularVenta(id: string, motivo: string): Promise<void> {
  await esperarRed();
  const problema = validarMotivoAnulacion(motivo);
  if (problema) throw new Error(problema);
  const venta = todas().find((otra) => otra.id === id);
  if (!venta) throw new Error("Venta no encontrada");
  if (venta.anulada) throw new Error("Esta venta ya estaba anulada");
  venta.anulada = { en: new Date().toISOString(), por: QUIEN, motivo: motivo.trim() };
  ajustarInicio(venta, -1);
}

export async function asignarReglaVenta(id: string, regla: ReglaComision): Promise<void> {
  await esperarRed();
  const lista = todas();
  const indice = lista.findIndex((otra) => otra.id === id);
  const venta = lista[indice];
  if (!venta) throw new Error("Venta no encontrada");
  const revisada = asignarReglaAVenta(venta, regla, { en: new Date().toISOString(), por: QUIEN });
  lista[indice] = revisada;
  // Solo cambia la comisión: lo cobrado ya estaba contado.
  ajustarInicio({ ...revisada, comisionCentavos: revisada.comisionCentavos - venta.comisionCentavos, comisionCompaneroCentavos: revisada.comisionCompaneroCentavos - venta.comisionCompaneroCentavos }, 1, { soloComision: true });
}
