import type { EstiloCorte, ItemCatalogo, ReglaComision } from "@mks/shared";
import { esperarRed } from "./barberos.mock";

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

function paquete(
  id: string,
  nombre: string,
  descripcion: string,
  precioClasico: number,
  duracionMin: number,
): ItemCatalogo {
  return {
    id,
    tipo: "paquete",
    nombre,
    nombreEnVenta: nombre.includes("con barba") ? nombre : `Paquete ${nombre}`,
    descripcion,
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

  paquete("tradicional", "Tradicional", "Corte, depilación de nariz", 200, 45),
  paquete("selecto", "Selecto", "Corte, cejas", 220, 45),
  paquete("vip", "VIP", "Corte, cejas, nariz", 260, 60),
  paquete("ejecutivo", "Ejecutivo", "Corte, cejas, mascarilla negra", 280, 60),
  paquete(
    "exclusivo",
    "Exclusivo",
    "Corte, cejas, mascarilla, nariz, pigmentación, limpieza facial 3 en 1, ojeras, toalla fría",
    380,
    85,
  ),
  paquete("selecto-barba", "Selecto con barba", "Corte, cejas y barba", 300, 60),
  paquete("vip-barba", "VIP con barba", "Corte, cejas, nariz y barba", 330, 60),
  paquete(
    "ejecutivo-barba",
    "Ejecutivo con barba",
    "Corte, cejas, mascarilla negra y barba",
    330,
    60,
  ),
  paquete("exclusivo-barba", "Exclusivo con barba", "Servicios del Exclusivo y barba", 450, 85),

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

export async function obtenerCatalogo(_barberoId: string): Promise<ItemCatalogo[]> {
  await esperarRed();
  return catalogo;
}
