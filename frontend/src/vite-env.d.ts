/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** "true" apaga el acceso protegido en desarrollo. Ver frontend/.env.example. */
  readonly VITE_SIN_ACCESO_PROTEGIDO?: string;
}
