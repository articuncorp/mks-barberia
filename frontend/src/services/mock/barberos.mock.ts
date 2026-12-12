import { MAX_INTENTOS_PIN, type Barbero, type ResultadoPin } from "@mks/shared";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * El PIN de prueba de todos es 1234.
 */
const PIN_DE_PRUEBA = "1234";

const usuarios = [
  { id: "carlos", nombre: "Carlos", rol: "dueno", intentos: 0 },
  { id: "mateo", nombre: "Mateo", rol: "barbero", intentos: 0 },
  { id: "diego", nombre: "Diego", rol: "barbero", intentos: 0 },
] satisfies Array<Pick<Barbero, "id" | "nombre" | "rol"> & { intentos: number }>;

export const esperarRed = () => new Promise((resolve) => setTimeout(resolve, 400));

export async function obtenerBarberos(): Promise<Barbero[]> {
  await esperarRed();
  return usuarios.map(({ intentos, ...usuario }) => ({
    ...usuario,
    pinBloqueado: intentos >= MAX_INTENTOS_PIN,
  }));
}

export async function entrarConPin(barberoId: string, pin: string): Promise<ResultadoPin> {
  await esperarRed();
  const usuario = usuarios.find(({ id }) => id === barberoId);
  if (!usuario) throw new Error("Barbero no encontrado");

  if (usuario.intentos < MAX_INTENTOS_PIN) {
    if (pin === PIN_DE_PRUEBA) {
      usuario.intentos = 0;
      return { ok: true };
    }
    usuario.intentos += 1;
  }
  return {
    ok: false,
    intentos: usuario.intentos,
    bloqueado: usuario.intentos >= MAX_INTENTOS_PIN,
  };
}
