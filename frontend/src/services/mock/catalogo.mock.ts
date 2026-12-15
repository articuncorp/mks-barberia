import {
  descripcionPaquete,
  diaDeLaSemana,
  fechaEnCancun,
  validarItemCatalogo,
  type DiaSemana,
  type EstiloCorte,
  type ItemCatalogo,
  type ItemCatalogoAdmin,
  type ItemCatalogoFormulario,
  type ReglaComision,
} from "@mks/shared";
import { esperarRed } from "./barberos.mock";
import { comisionParaBarbero, registrarReglaGeneral } from "./comisiones.mock";

/** Hace de servidor mientras no existe la API. Se borra al conectar el backend. */

/** En la API depende de que hoy sea jueves. Aquí siempre está, para poder revisar la pantalla. */
const JUEVES_DISPONIBLE = true;

const pesos = (cantidad: number) => cantidad * 100;
const fijo = (monto: number): ReglaComision => ({ tipo: "fijo", montoCentavos: pesos(monto) });
const MITAD: ReglaComision = { tipo: "porcentaje", porcentaje: 50 };

function servicio(
  id: string,
  nombre: string,
  precio: number,
  duracionMin: number,
  comision = MITAD,
  estiloCorte?: EstiloCorte,
): ItemCatalogo {
  return {
    id,
    tipo: "servicio",
    nombre,
    duracionMin,
    precioMinCentavos: pesos(precio),
    precioMaxCentavos: pesos(precio),
    estiloCorte,
    comision,
    disponibleHoy: true,
  };
}

interface ContenidoPaquete {
  incluyeCorte: boolean;
  serviciosIncluidos: string[];
  otrosIncluidos: string;
}

/** Qué trae cada paquete. En la BD es paquete_servicios; los "otros" no se venden sueltos. */
const contenidos = new Map<string, ContenidoPaquete>();

const CEJAS = "delineado-cejas";
const NARIZ = "depilacion-nariz";
const MASCARILLA = "mascarilla-negra";
const BARBA = "delineado-barba";
const OJERAS = "parche-ojeras";

function paquete(
  id: string,
  nombre: string,
  serviciosIncluidos: string[],
  precioClasico: number,
  duracionMin: number,
  otrosIncluidos = "",
): ItemCatalogo {
  contenidos.set(id, { incluyeCorte: true, serviciosIncluidos, otrosIncluidos });
  return {
    id,
    tipo: "paquete",
    nombre,
    nombreEnVenta: nombre.includes("con barba") ? nombre : `Paquete ${nombre}`,
    duracionMin,
    precioMinCentavos: pesos(precioClasico),
    precioMaxCentavos: pesos(precioClasico + 20),
    comision: MITAD,
    disponibleHoy: true,
  };
}

export const catalogo: ItemCatalogo[] = [
  servicio("corte-clasico", "Corte clásico", 180, 30, fijo(80), "clasico"),
  servicio("corte-fade", "Corte fade", 200, 30, fijo(100), "fade"),
  servicio("delineado-barba", "Delineado de barba", 120, 10),
  servicio("limpieza-profunda", "Limpieza profunda", 120, 20),
  servicio("afeitado", "Afeitado", 100, 15),
  servicio("delineado-cejas", "Delineado de cejas", 80, 5),
  servicio("mascarilla-negra", "Mascarilla negra", 80, 15),
  servicio("depilacion-nariz", "Depilación de nariz", 50, 5),
  servicio("parche-ojeras", "Parche de ojeras", 20, 5),
  servicio("greca-basica", "Greca básica", 20, 5),
  servicio("linea-ceja", "Línea en ceja", 10, 2),

  paquete("tradicional", "Tradicional", [NARIZ], 200, 45),
  paquete("selecto", "Selecto", [CEJAS], 220, 45),
  paquete("vip", "VIP", [CEJAS, NARIZ], 260, 60),
  paquete("ejecutivo", "Ejecutivo", [CEJAS, MASCARILLA], 280, 60),
  paquete(
    "exclusivo",
    "Exclusivo",
    [CEJAS, MASCARILLA, NARIZ, OJERAS],
    380,
    85,
    "pigmentación en corte, limpieza facial 3 en 1, toalla fría",
  ),
  paquete("selecto-barba", "Selecto con barba", [CEJAS, BARBA], 300, 60),
  paquete("vip-barba", "VIP con barba", [CEJAS, NARIZ, BARBA], 330, 60),
  paquete("ejecutivo-barba", "Ejecutivo con barba", [CEJAS, MASCARILLA, BARBA], 330, 60),
  paquete(
    "exclusivo-barba",
    "Exclusivo con barba",
    [BARBA, CEJAS, MASCARILLA, NARIZ, OJERAS],
    450,
    85,
    "pigmentación en barba, limpieza facial 3 en 1, toalla fría",
  ),

  {
    id: "jueves-amigos",
    tipo: "promocion",
    nombre: "Jueves de Amigos",
    nombreEnVenta: "Jueves de Amigos (2 cortes)",
    descripcion: "Dos cortes · Solo jueves",
    duracionMin: 60,
    precioMinCentavos: pesos(299),
    precioMaxCentavos: pesos(299),
    comision: MITAD,
    disponibleHoy: JUEVES_DISPONIBLE,
  },
];

/** La descripción del paquete en la tablet sale de lo que incluye, con los nombres de hoy. */
function describir(item: ItemCatalogo) {
  const contenido = contenidos.get(item.id);
  if (!contenido) return;
  const nombres = contenido.serviciosIncluidos.map((id) => catalogo.find((otro) => otro.id === id)?.nombre ?? id);
  item.descripcion = descripcionPaquete(contenido.incluyeCorte, nombres, contenido.otrosIncluidos);
}
catalogo.forEach(describir);

/** Lo que solo maneja el dueño. Lo demás se edita directo en `catalogo`, que usan la tablet y la agenda. */
const estado = new Map<string, { activo: boolean; diasValidos: DiaSemana[] | null }>(
  catalogo.map(({ id }) => [id, { activo: true, diasValidos: id === "jueves-amigos" ? [4] : null }]),
);

function estadoDe(id: string) {
  const encontrado = estado.get(id);
  if (!encontrado) throw new Error("Servicio no encontrado");
  return encontrado;
}

/**
 * Lo que ve la tablet: solo lo activo, marcando si hoy se puede vender y con la comisión que
 * le toca hoy a ese barbero (su excepción o la general).
 */
export async function obtenerCatalogo(barberoId: string): Promise<ItemCatalogo[]> {
  await esperarRed();
  const hoy = diaDeLaSemana(fechaEnCancun(new Date())) as DiaSemana;
  return catalogo
    .filter(({ id }) => estadoDe(id).activo)
    .map((item) => {
      const { diasValidos } = estadoDe(item.id);
      const disponibleHoy = !diasValidos || diasValidos.includes(hoy) || (item.id === "jueves-amigos" && JUEVES_DISPONIBLE);
      return { ...item, disponibleHoy, comision: comisionParaBarbero(item.id, barberoId) };
    });
}

/** Todo el catálogo, activo e inactivo, para la sección Catálogo del dueño. */
export async function obtenerCatalogoAdmin(): Promise<ItemCatalogoAdmin[]> {
  await esperarRed();
  return catalogo.map(({ comision: _comision, disponibleHoy: _disponible, ...item }) => {
    const { activo, diasValidos } = estadoDe(item.id);
    const contenido = contenidos.get(item.id);
    return {
      ...item,
      ...(contenido && { ...contenido, serviciosIncluidos: [...contenido.serviciosIncluidos] }),
      activo,
      diasValidos: diasValidos && [...diasValidos],
    };
  });
}

function validar(datos: ItemCatalogoFormulario) {
  const problema = validarItemCatalogo(datos);
  if (problema) throw new Error(problema);
}

function aplicar(item: ItemCatalogo, datos: ItemCatalogoFormulario) {
  item.nombre = datos.nombre.trim();
  item.precioMinCentavos = datos.precioMinCentavos;
  item.precioMaxCentavos = datos.precioMaxCentavos;
  item.duracionMin = datos.duracionMin;
  if (item.tipo === "paquete") {
    item.nombreEnVenta = item.nombre.includes("con barba") ? item.nombre : `Paquete ${item.nombre}`;
    contenidos.set(item.id, {
      incluyeCorte: Boolean(datos.incluyeCorte),
      serviciosIncluidos: [...(datos.serviciosIncluidos ?? [])],
      otrosIncluidos: datos.otrosIncluidos?.trim() ?? "",
    });
    describir(item);
  } else {
    item.descripcion = datos.descripcion?.trim() || undefined;
  }
  if (datos.clase === "corte") item.estiloCorte = datos.estiloCorte;
  estadoDe(item.id).diasValidos = datos.diasValidos && [...datos.diasValidos];
}

/** Al darlo de alta se crea también su regla general de comisión (sin regla no se calcula). */
export async function crearItemCatalogo(datos: ItemCatalogoFormulario, comision: ReglaComision): Promise<void> {
  await esperarRed();
  validar(datos);
  if (datos.clase === "promocion") throw new Error("Las promociones no se crean desde aquí");
  const id = `${datos.nombre.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\W+/g, "-")}-${Date.now()}`;
  const item: ItemCatalogo = {
    id,
    tipo: datos.clase === "paquete" ? "paquete" : "servicio",
    nombre: "",
    duracionMin: 0,
    precioMinCentavos: 0,
    precioMaxCentavos: 0,
    comision,
    disponibleHoy: true,
  };
  estado.set(id, { activo: true, diasValidos: null });
  aplicar(item, datos);
  // Primero la regla (siembra las de inicio sin este servicio) y luego el servicio.
  registrarReglaGeneral(id, comision);
  catalogo.push(item);
}

/** Los precios nuevos aplican a ventas nuevas; las registradas conservan el suyo. */
export async function editarItemCatalogo(id: string, datos: ItemCatalogoFormulario): Promise<void> {
  await esperarRed();
  validar(datos);
  const item = catalogo.find((otro) => otro.id === id);
  if (!item) throw new Error("Servicio no encontrado");
  aplicar(item, datos);
  // Si cambió el nombre de un servicio, los paquetes que lo traen lo dicen con el nombre nuevo.
  if (item.tipo === "servicio") catalogo.forEach(describir);
}

export async function cambiarEstadoItemCatalogo(id: string, activo: boolean): Promise<void> {
  await esperarRed();
  estadoDe(id).activo = activo;
}
