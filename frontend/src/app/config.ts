/**
 * Opciones para desarrollar. Se leen de frontend/.env.development.local (ver .env.example).
 * `import.meta.env.DEV` es falso en el build de producción, así que ahí nunca se apagan.
 */
export const SIN_ACCESO_PROTEGIDO =
  import.meta.env.DEV && import.meta.env.VITE_SIN_ACCESO_PROTEGIDO === "true";
