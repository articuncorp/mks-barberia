import {
  MAX_INTENTOS_PIN,
  pinValido,
  type Barbero,
  type BarberoAdmin,
  type BarberoEnAgenda,
  type BarberoFormulario,
  type ResultadoPin,
  type Rol,
  type Turno,
} from "@mks/shared";

/**
 * Hace de servidor mientras no existe la API. Se borra al conectar el backend.
 * El PIN de prueba de los barberos de inicio es 1234. Lo que cambia el dueño en Barberos
 * (altas, PIN, desactivar) se ve en la tablet hasta que se recarga la página.
 */
const PIN_DE_PRUEBA = "1234";

interface UsuarioMock {
  id: string;
  nombre: string;
  rol: Rol;
  activo: boolean;
  pin: string;
  intentos: number;
  turno: Turno | null;
  citasPendientes: number;
}

const usuarios: UsuarioMock[] = [
  usuario("carlos", "Carlos", "dueno", { inicio: "11:00", fin: "14:30" }, 3),
  usuario("mateo", "Mateo", "barbero", { inicio: "14:30", fin: "20:00" }, 3),
  usuario("diego", "Diego", "barbero", { inicio: "14:30", fin: "20:00" }, 3),
];

function usuario(id: string, nombre: string, rol: Rol, turno: Turno, citasPendientes: number): UsuarioMock {
  return { id, nombre, rol, activo: true, pin: PIN_DE_PRUEBA, intentos: 0, turno, citasPendientes };
}

export const esperarRed = () => new Promise((resolve) => setTimeout(resolve, 400));

function buscar(id: string) {
  const encontrado = usuarios.find((item) => item.id === id);
  if (!encontrado) throw new Error("Barbero no encontrado");
  return encontrado;
}

/** Los que aparecen en la tablet: solo los activos. */
export async function obtenerBarberos(): Promise<Barbero[]> {
  await esperarRed();
  return usuarios
    .filter(({ activo }) => activo)
    .map(({ id, nombre, rol, intentos }) => ({
      id,
      nombre,
      rol,
      pinBloqueado: intentos >= MAX_INTENTOS_PIN,
    }));
}

export async function entrarConPin(barberoId: string, pin: string): Promise<ResultadoPin> {
  await esperarRed();
  const encontrado = buscar(barberoId);

  if (encontrado.intentos < MAX_INTENTOS_PIN) {
    if (pin === encontrado.pin) {
      encontrado.intentos = 0;
      return { ok: true };
    }
    encontrado.intentos += 1;
  }
  return {
    ok: false,
    intentos: encontrado.intentos,
    bloqueado: encontrado.intentos >= MAX_INTENTOS_PIN,
  };
}

/** Todo el personal, activo y desactivado, para la sección Barberos del dueño. */
export async function obtenerPersonal(): Promise<BarberoAdmin[]> {
  await esperarRed();
  return usuarios.map(({ id, nombre, rol, activo, intentos, turno, citasPendientes }) => ({
    id,
    nombre,
    rol,
    activo,
    pinBloqueado: intentos >= MAX_INTENTOS_PIN,
    turno: turno && { ...turno },
    citasPendientes,
  }));
}

function validarFormulario({ nombre, turno }: BarberoFormulario) {
  if (!nombre.trim()) throw new Error("Falta el nombre");
  if (turno.fin <= turno.inicio) throw new Error("La salida debe ser después de la entrada");
}

export async function crearBarbero(datos: BarberoFormulario & { pin: string }): Promise<void> {
  await esperarRed();
  validarFormulario(datos);
  if (!pinValido(datos.pin)) throw new Error("El PIN debe tener 4 dígitos");
  const id = `${datos.nombre.trim().toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;
  usuarios.push({ ...usuario(id, datos.nombre.trim(), "barbero", datos.turno, 0), pin: datos.pin });
}

export async function editarBarbero(id: string, datos: BarberoFormulario): Promise<void> {
  await esperarRed();
  validarFormulario(datos);
  const encontrado = buscar(id);
  encontrado.nombre = datos.nombre.trim();
  encontrado.turno = { ...datos.turno };
}

/** También lo desbloquea: el contador de intentos vuelve a cero. */
export async function restablecerPin(id: string, pin: string): Promise<void> {
  await esperarRed();
  if (!pinValido(pin)) throw new Error("El PIN debe tener 4 dígitos");
  const encontrado = buscar(id);
  encontrado.pin = pin;
  encontrado.intentos = 0;
}

export async function cambiarEstadoBarbero(id: string, activo: boolean): Promise<void> {
  await esperarRed();
  const encontrado = buscar(id);
  if (encontrado.rol === "dueno") throw new Error("El dueño no se puede desactivar");
  encontrado.activo = activo;
}

/** Personal para la agenda. Los desactivados no tienen turno, pero sus citas siguen ahí. */
export function personalParaAgenda(): (BarberoEnAgenda & { activo: boolean })[] {
  return usuarios.map(({ id, nombre, rol, activo, turno }) => ({
    id,
    nombre,
    esDueno: rol === "dueno",
    activo,
    turno: activo && turno ? { ...turno } : null,
  }));
}
