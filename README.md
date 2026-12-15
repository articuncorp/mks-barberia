# MKS Barbería

Punto de venta (PWA) y bot de WhatsApp para una barbería. El contexto y las decisiones del proyecto están en [CLAUDE.md](CLAUDE.md).

## Levantar el proyecto

Necesitas Node 24 (la versión está en `.nvmrc`; con fnm: `fnm use`).

```
npm install
npm run dev
```

El frontend abre en http://localhost:5173 y manda `/api` a http://localhost:3000.

### Opciones para desarrollar

Copia `frontend/.env.example` como `frontend/.env.development.local` (git no lo sube). Con `VITE_SIN_ACCESO_PROTEGIDO=true`, Reportes y Ventas anuladas no piden la contraseña del dueño cada 10 minutos. Solo funciona con `npm run dev`; el build de producción lo ignora. Reinicia `npm run dev` después de cambiarlo.

## Comandos (desde la raíz)

| Comando | Qué hace |
|---|---|
| `npm run dev` | Levanta el frontend |
| `npm run typecheck` | Revisa los tipos |
| `npm test` | Corre las pruebas |
| `npm run build` | Genera la versión de producción |
| `npm install <paquete> -w frontend` | Agrega una dependencia al frontend (`-w backend` para el backend) |

Las carpetas vacías llevan un `.gitkeep` para que git las suba; bórralo cuando la carpeta ya tenga archivos.
