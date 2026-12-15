import {
  MAX_INTENTOS_CONTRASENA,
  MIN_LARGO_CONTRASENA,
  MINUTOS_ACCESO_PROTEGIDO,
  type ResultadoCambioContrasena,
  type ResultadoLogin,
  type SesionDueno,
} from "@mks/shared";
import { esperarRed } from "./barberos.mock";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * Credenciales de prueba: usuario "carlos", contraseña "prueba-dueno".
 *
 * La sesión se guarda en sessionStorage para que recargar no saque al dueño; con la API real
 * será una cookie httpOnly que el navegador no deja leer.
 */
const CREDENCIALES = { usuario: "carlos", contrasena: "prueba-dueno" };
const CLAVE_SESION = "mks-mock-sesion-dueno";

let intentosFallidos = 0;

function accesoHasta() {
  return new Date(Date.now() + MINUTOS_ACCESO_PROTEGIDO * 60_000).toISOString();
}

function leerSesion(): SesionDueno | null {
  const guardada = sessionStorage.getItem(CLAVE_SESION);
  return guardada ? (JSON.parse(guardada) as SesionDueno) : null;
}

function guardarSesion(sesion: SesionDueno) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

function fallo(): ResultadoLogin {
  intentosFallidos = Math.min(intentosFallidos + 1, MAX_INTENTOS_CONTRASENA);
  return {
    ok: false,
    intentosRestantes: MAX_INTENTOS_CONTRASENA - intentosFallidos,
    bloqueado: intentosFallidos >= MAX_INTENTOS_CONTRASENA,
  };
}

export async function obtenerSesionDueno(): Promise<SesionDueno | null> {
  await esperarRed();
  return leerSesion();
}

export async function iniciarSesionDueno(usuario: string, contrasena: string): Promise<ResultadoLogin> {
  await esperarRed();
  if (intentosFallidos >= MAX_INTENTOS_CONTRASENA) return fallo();
  if (usuario.trim().toLowerCase() !== CREDENCIALES.usuario || contrasena !== CREDENCIALES.contrasena) {
    return fallo();
  }
  intentosFallidos = 0;
  const sesion: SesionDueno = {
    nombre: "Carlos",
    sucursal: "Sucursal Principal",
    accesoProtegidoHasta: accesoHasta(),
  };
  guardarSesion(sesion);
  return { ok: true, sesion };
}

/** Vuelve a pedir la contraseña para reportes y ventas anuladas. */
export async function confirmarAccesoProtegido(contrasena: string): Promise<ResultadoLogin> {
  await esperarRed();
  const sesion = leerSesion();
  if (!sesion) throw new Error("La sesión del dueño terminó");
  if (intentosFallidos >= MAX_INTENTOS_CONTRASENA || contrasena !== CREDENCIALES.contrasena) {
    return fallo();
  }
  intentosFallidos = 0;
  const renovada = { ...sesion, accesoProtegidoHasta: accesoHasta() };
  guardarSesion(renovada);
  return { ok: true, sesion: renovada };
}

export async function cerrarSesionDueno(): Promise<void> {
  await esperarRed();
  sessionStorage.removeItem(CLAVE_SESION);
}

/** Cambia la contraseña del dueño. Con la API real, también cierra sus otras sesiones. */
export async function cambiarContrasena(actual: string, nueva: string): Promise<ResultadoCambioContrasena> {
  await esperarRed();
  if (intentosFallidos >= MAX_INTENTOS_CONTRASENA) return { ok: false, motivo: "bloqueado" };
  if (actual !== CREDENCIALES.contrasena) {
    const resultado = fallo();
    return { ok: false, motivo: !resultado.ok && resultado.bloqueado ? "bloqueado" : "actual_incorrecta" };
  }
  if (nueva.length < MIN_LARGO_CONTRASENA) return { ok: false, motivo: "muy_corta" };
  intentosFallidos = 0;
  CREDENCIALES.contrasena = nueva;
  return { ok: true };
}
