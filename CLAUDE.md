# CLAUDE.md: Sistema para barbería

Archivo de contexto del proyecto. Se actualiza cada vez que se decide o se aclara algo. Lo que está aquí es lo acordado; lo que está en "Pendientes" todavía no.

## Qué es

Primer proyecto con cliente real de un equipo de 4 estudiantes de la UT Cancún. Es un sistema para una barbería en Cancún con dos partes:

1. **App de punto de venta (PWA):** corre en una tablet compartida. Cada barbero registra sus servicios, la comisión se calcula sola y el dueño ve reportes.
2. **Bot de WhatsApp:** agenda citas (cancelar, reprogramar y recordatorios solo si se contratan como extra).

**Estado (12 dic 2026):** diseño y prototipo aprobados; estructura del repo definida (ver "Estructura del repo"). Se empieza a programar con lo que hay en Figma. **Estado (10 dic 2026):** el cliente aceptó el **Paquete Estándar**, ya entregó catálogo, comisiones y duraciones, y aceptó la cuota de **$600 MXN al mes**. Todo (BD y hosting) va en **Railway Pro**; ya no se usa Supabase. Toca cerrar la BD (propuesta v1 + cambios recomendados) y arrancar el desarrollo.

**Diseño y prototipo (11 dic, aprobados por el cliente):** diseño en Figma "Barberia-MKS" (https://www.figma.com/design/F37Gb6s0tG6QWDMz7tN9r7/Barberia-MKS): flujo del barbero (8 pantallas) y panel del dueño (8 pantallas + 18 modales). Prototipo del barbero en Figma Make (https://www.figma.com/make/0C2bRe6nKqbubdOczh83uV/Frontend-Barberia-Mks), React 19 + TypeScript + Vite + Tailwind 4, datos en memoria. **El desarrollo sigue lo que hay en Figma.** En esa versión el barbero no puede marcar una cita como "No llegó" (solo el dueño desde la agenda). Carlos aparece con comisión; si se confirma que cuando él corta todo es del negocio, se le pone excepción de 0% desde Comisiones.

**Documentación técnica interna (para el equipo, no para el cliente):** Google Doc "documento barberia": https://docs.google.com/document/d/1Ne4WEnm4Xr6lqDmydghE0AGaYSaCuLyza34a2P5L4Nw/edit (30 tablas: requerimientos, catálogo, arquitectura, BD, flujos, seguridad, bot, despliegue, riesgos, cronograma, estado, pendientes, bitácora, referencias IEEE).

## Equipo y tiempos

- 4 personas, de 2 a 4 horas al día cada una (40 a 80 horas a la semana entre todos).
- Horas: Estándar ~175 h; ampliación +73 h; segunda sucursal +25 h.
- Semanas (5 días/semana, ~70% de avance real): Estándar 7 / 5 / 4 semanas a 2 / 3 / 4 h por día; con ampliación 9 / 6 / 5; con sucursal 10 / 7 / 5. Al cliente se le promete el tiempo de 2 h al día. Sumar una semana por fiestas de diciembre.

## Alcance acordado: Paquete Estándar

- Cotizado en **$12,000 MXN** de desarrollo + mensualidad (sin IVA): se cotizó en $1,000 y el **10 dic quedó en $600 MXN**. La forma de pago que se sugirió fue 40% de anticipo, 30% al entregar el punto de venta y 30% al entregar el bot (falta confirmarla con el cliente).
- **Incluye:** usuarios (dueño y barberos), catálogo de servicios, registro de servicios por barbero, comisiones configurables, reporte semanal, agenda con horarios por barbero y bot de WhatsApp con botones para agendar.
- **No incluye:** IA (es el Paquete Inteligente, queda como posible mejora), procesamiento de pagos (solo se registra el método de pago), inventario, impresora de tickets, facturación electrónica y equipo físico.
- **Mensualidad ($600, acordada el 10 dic):** prácticamente solo cubre los servicios: Railway Pro (BD PostgreSQL + hosting de API, webhook y PWA), dominio y mensajes del bot (hasta 2,000 al mes). Supabase ya no se usa. Gemini no entra porque la IA no se contrató. Falta definir por escrito qué soporte incluye (ver Pendientes).

## Extras fuera del Paquete Estándar

Propuesta de precios del 3 dic (**pendiente de presentar al cliente**):

| Pedido | Horas aprox. | Precio propuesto |
|---|---|---|
| Comisión de monto fijo además de porcentaje | 3 a 5 h | Incluido (es parte de "comisiones configurables") |
| Descansos variables (bloqueos de agenda) | 4 a 6 h | Incluido (sin esto la agenda no sirve) |
| Paquetes como combos de servicios | 4 a 8 h | Incluido (su comisión es una sola regla del paquete) |
| Recordatorios automáticos | 8 a 10 h | $1,000 MXN (ya cotizado) |
| Cancelar y reprogramar por WhatsApp | 12 a 18 h | $1,500 MXN |
| Funcionar sin internet (PWA offline) | 20 a 35 h | $3,000 MXN |
| Reportes por día, semana, mes y año, con exportación | 15 a 20 h | $2,000 MXN |
| **Paquete de ampliación (los cuatro anteriores)** | 55 a 83 h | **$6,000 MXN** (en vez de $7,500) |
| Segunda sucursal (al abrirla) | 20 a 30 h | $3,500 MXN + $300 a $500 MXN más al mes |

- Con la ampliación: $18,000 MXN en total, mensualidad de $1,200 MXN (los recordatorios usan plantillas de WhatsApp de pago, ~$0.16 MXN cada una) y 9 semanas a 2 h por día (6 semanas a 3 h).
- La BD se diseña desde ahora para todo esto, aunque se cobre después, para no migrar datos.

**Actualización 6 dic 2026:**
- Reportes completos (día, semana, mes, año; por barbero, servicio y método de pago; exportación) se incluyen **sin costo por ahora**.
- Recordatorios, cancelar y reprogramar se ofrecen como **un solo extra** (precio por definir).
- Recordatorios e IA **todavía no se hablan con el cliente**.
- Por lo anterior, la tabla de arriba y el "Paquete de ampliación" ($6,000 / $18,000 / $1,200) **ya no cuadran**: hay que recalcular precio y semanas antes de presentarlos.
- Documento de alcance y requerimientos funcionales (60 RF + extras, 18 reglas de negocio, 17 pendientes; actualizado el 9 dic): https://claude.ai/artifact/YCnoJrTRGZqXfx2E5ZwApt

## Requisitos del cliente (respuestas del 3 y 9 dic 2026)

| Tema | Respuesta |
|---|---|
| Barberos | 3 hoy y 3 a futuro (el dueño también corta) |
| Paquetes | 9 paquetes (5 sin barba, 4 con barba); ver Catálogo |
| Duración | Ver Catálogo. Los paquetes reservan su propia duración (45, 60 u 85 min) |
| Horarios | Barbería de 11:00 a 20:00. Dueño de 11:00 a 14:30; barberos de 14:30 a 20:00. Descansos variables, sin hora de comida |
| Comisiones | Corte fade $100 fijo, clásico $80 fijo (niño igual); adicionales 50%; paquetes y promoción 50% del precio cobrado. Probablemente se fijen en 2027 |
| Precio al cobrar | (11 dic) Fijo según el estilo de corte: corte $180 clásico / $200 fade; paquetes +$20 con fade |
| Propinas | 100% para el barbero |
| Terminal de tarjeta | El dueño absorbe la comisión; no cambia la del barbero |
| Formas de pago | Efectivo, transferencia y tarjeta; solo se registra cuál se usó |
| Tolerancia | 10 minutos |
| Promociones | Jueves de Amigos (2 cortes por $299), agendable por WhatsApp. No hay otras |
| Cancelar/reprogramar y recordatorios | Sí, los quiere |
| Sin internet | Lo prefiere ("si se puede") |
| Quién registra | Cada barbero, en una tablet compartida |
| Reportes | Totales, por barbero, por servicio y por método de pago; por día, semana, mes y, si se puede, año |
| Número del bot | El actual de la barbería: 998 385 0240 |
| Tablet | No tiene; no necesita impresora |
| Inventario | No |
| Sucursales | Planea abrir otra en 2 o 3 meses |

## Catálogo (9 dic 2026, precios en MXN)

Servicios sueltos:

| Servicio | Precio | Duración | Comisión |
|---|---|---|---|
| Corte fade (adulto o niño) | $200 | 30 min | $100 fijo |
| Corte clásico (adulto o niño) | $180 | 30 min | $80 fijo |
| Delineado de barba | $120 | 10 min | 50% |
| Limpieza profunda | $120 | 20 min | 50% |
| Afeitado | $100 | 15 min | 50% |
| Delineado de cejas | $80 | 5 min | 50% |
| Mascarilla negra | $80 | 15 min | 50% |
| Depilación de nariz | $50 | 5 min | 50% |
| Parche de ojeras | $20 | 5 min | 50% |
| Greca básica | $20 | 5 min | 50% |
| Línea en ceja | $10 | 2 min | 50% |

- El corte vale $180 clásico y $200 fade (precio fijo según el estilo que elige el barbero).
- Solo dentro de paquetes, sin precio propio: pigmentación en corte, pigmentación en barba y toalla fría.
- Todos los paquetes incluyen toalla caliente y bebida de cortesía.

Paquetes (comisión 50% del precio cobrado). **Desde el 11 dic los precios son fijos: el menor es con corte clásico y el mayor con fade (+$20)**; los paquetes con barba quedan como en Figma (el cliente aprobó el prototipo):

| Paquete | Incluye | Precio | Agenda |
|---|---|---|---|
| Tradicional | Corte, nariz | $200–$220 | 45 min |
| Selecto sin barba | Corte, cejas | $220–$240 | 45 min |
| VIP sin barba | Corte, cejas, nariz | $260–$280 | 60 min |
| Ejecutivo sin barba | Corte, cejas, mascarilla | $280–$300 | 60 min |
| Exclusivo sin barba | Corte, cejas, mascarilla, nariz, pigmentación en corte, limpieza facial 3 en 1, parche de ojeras, toalla fría | $380–$400 | 85 min |
| Selecto con barba | Corte, cejas, barba | $300 / $320 | 60 min |
| VIP con barba | Corte, cejas, nariz, barba | $330 / $350 | 60 min |
| Ejecutivo con barba | Corte, cejas, mascarilla, barba | $330 / $350 | 60 min |
| Exclusivo con barba | Corte, barba, cejas, mascarilla, nariz, pigmentación en barba, limpieza facial 3 en 1, parche de ojeras, toalla fría | $450–$470 | 85 min |

Promoción: **Jueves de Amigos**, 2 cortes por $299, solo jueves. La atiende uno o dos barberos (según quién esté libre); comisión 50% en ambos casos.

## Reglas de negocio

- La comisión puede ser **monto fijo** o **porcentaje del precio cobrado**, y se define por servicio, paquete o promoción, con excepción opcional por barbero. Las reglas tienen fecha de vigencia.
- Paquetes y promociones: **50% del precio cobrado**, no la suma de las comisiones de sus servicios (ej. Selecto con barba en $300 → $150 al barbero).
- (11 dic) Los precios son fijos y salen del estilo de corte que elige el barbero: `precio_min` = clásico, `precio_max` = fade. El trigger valida que el precio cobrado sea uno de los dos.
- El dueño puede editar servicios, paquetes (contenido, precios y duración), comisiones y horarios desde su panel; nada de eso va fijo en código.
- Jueves de Amigos: se registra como **dos cortes de $149.50**, cada uno a nombre del barbero que lo hizo, con 50% ($74.75 cada uno; $149.50 si uno hace los dos). Solo jueves.
- La comisión se **congela en cada venta** (tipo, valor y monto). Si después cambia la regla, las ventas pasadas no se recalculan.
- Las propinas son del barbero y no entran en el cálculo de comisión.
- La comisión de la terminal no se registra ni afecta a nadie.
- Ganancia del dueño por servicio = precio cobrado − comisión.
- Tolerancia de 10 minutos antes de marcar la cita como "no llegó".
- Una venta nunca se borra: se anula con motivo y con quién la anuló.
- Si se agrega IA: solo interpreta lo que pide el cliente y llama funciones. El backend valida la disponibilidad y el bot confirma con botones antes de guardar.
- Las reglas se aplican en la propia BD (restricciones, funciones y vistas), no solo en la app.
- Comisión que aplica: regla vigente en la fecha de la venta; primero la del barbero para ese servicio, luego la general del servicio. Cuando el dueño corta: en Figma tiene comisión; si el cliente confirma que todo es para el negocio, se le pone excepción de 0%.
- Horarios libres = `horarios_trabajo` − `bloqueos_agenda` − citas activas. Duración de la cita = suma de sus servicios, **redondeada hacia arriba a múltiplos de 5 min** (línea en ceja dura 2 min); un **paquete usa su propia duración**. Precisión interna de 5 min, pero el bot ofrece horarios cada 15 o 30 min (las listas de WhatsApp tienen máximo 10 opciones).
- Jueves de Amigos en la agenda: dos citas ligadas (`grupo_id`); con un barbero, seguidas (60 min); con dos, a la misma hora.
- La restricción contra doble reserva cubre citas pendientes y confirmadas.
- Reprogramar crea una cita nueva ligada a la original (`cita_origen_id`) y marca la original como reprogramada.
- Ventas offline: se insertan con UUID; si la tablet reenvía una ya sincronizada, se ignora. Anular una venta es una operación aparte del dueño, solo con conexión.
- Los reportes usan `creada_en_dispositivo`; si difiere mucho de la hora del servidor al sincronizar, se marca para revisar (por si la tablet tiene mal la hora).
- Permisos: el barbero ve solo lo suyo y el dueño ve todo. El bot trabaja desde el servidor con la llave de servicio. Con el login propio, nuestra API decide qué ve cada quien (la tablet guarda la sesión del local y el PIN cambia de barbero); el dueño usa contraseña completa para reportes, anulaciones y configuración.

## Stack decidido

- **App:** web app instalable (PWA). Sin Play Store ni App Store.
- **Modo sin internet (decidido 3 dic, se construye si el cliente lo contrata):** PWA con funcionamiento offline:
  - Service worker para que la app abra sin conexión.
  - IndexedDB (ej. Dexie.js) con copia local de servicios, reglas de comisión, usuarios (hash del PIN) y la agenda del día.
  - Las ventas se guardan en una cola local y se suben al volver la conexión (upsert por `id` UUID generado en la tablet, así no se duplican).
  - La comisión se calcula en la tablet con la regla vigente en `creada_en_dispositivo`; el servidor la valida al sincronizar.
  - Sin internet solo se registran ventas; la agenda se ve en modo lectura. El bot no se afecta porque corre en Railway.
  - Tablet Android con Chrome recomendada (iPad/Safari no soporta Background Sync; ahí se sincroniza solo con la app abierta).
- **Hosting (actualizado 10 dic):** todo en un solo proyecto de Railway con plan **Pro** ($20 USD al mes con $20 de uso incluidos): API + webhook de WhatsApp (siempre encendido), PWA y PostgreSQL. Dos ambientes: desarrollo (número de prueba de Meta) y producción.
- **Dominio (decidido 10 dic):** se compra desde el mismo Railway (Railway Domains). Railway lo conecta al servicio solo (sin copiar registros DNS), pone el HTTPS, privacidad WHOIS y renovación automática. El precio exacto depende de la terminación y se ve antes de pagar. Queda en la cuenta del equipo; si el cliente después lo quiere a su nombre o cambia de proveedor, se puede transferir a otro registrador desde Railway (con 2FA y a partir de 60 días de registrado). Antes (9 dic) se había propuesto Cloudflare.
- **Base de datos:** PostgreSQL en Railway (plan Pro, $20 USD al mes con $20 de uso incluidos), en el mismo proyecto que la API. Respaldos programados y PITR solo en Pro. Hasta el 10 dic se planeaba Supabase; se cambió para tener todo en un solo lugar.
- **Login propio (decidido 3 dic, no Supabase Auth):** incluido en el Estándar, no se cobra aparte. La app no habla directo con la base de datos: todo pasa por nuestra API en Railway, y PostgreSQL solo acepta conexiones por la red privada de Railway. Contraseña del dueño y PIN de barberos con hash (bcrypt/argon2), bloqueo tras 5 intentos, sesiones con vencimiento. El dueño restablece los PIN; la contraseña del dueño la restablece el equipo.
- **WhatsApp:** Cloud API directo con Meta, sin intermediarios. Número de prueba gratis para desarrollar. En producción, el número actual de la barbería (998 385 0240). Si está en la app WhatsApp Business, Meta permite "coexistencia" (app y Cloud API en el mismo número); si está en WhatsApp normal, hay que pasarlo primero a WhatsApp Business o dejarlo solo para la API. Verificar requisitos al conectarlo.
- **IA (si se agrega):** API de Gemini Flash o Flash-Lite en plan de pago. Nada de Ollama ni RAG.
- **Zona horaria:** America/Cancun (UTC−5, sin horario de verano).

## Estructura del repo (decidida 12 dic, basada en el diseño de Figma)

Monorepo con npm workspaces (`@mks/shared`, `frontend`, `backend`), todo en TypeScript, Node.js 24 LTS. Un solo servicio en Railway: Express sirve la API en `/api` y el build del frontend en lo demás (mismo dominio, cookie httpOnly sin CORS). Las reglas de dinero viven en `packages/shared` y las usan los dos lados: el frontend para la vista previa, el backend para decidir y congelar.

```
mks-barberia/
├── .github/workflows/ci.yml          # typecheck + tests + build en cada PR
├── .gitignore
├── .nvmrc                            # 24
├── package.json                      # workspaces y scripts: dev, build, test, typecheck, migrate, seed
├── tsconfig.base.json                # opciones TS comunes (strict)
├── railway.json                      # build, start y preDeploy (migraciones)
├── README.md                         # cómo levantar el proyecto en local
├── CLAUDE.md
│
├── packages/
│   └── shared/                       # @mks/shared: lo usan frontend y backend
│       ├── package.json
│       ├── tsconfig.json
│       ├── src/
│       │   ├── index.ts
│       │   ├── types/
│       │   │   ├── usuario.ts        # Barbero, Rol (dueno | barbero)
│       │   │   ├── catalogo.ts       # Servicio, Paquete, Promocion, EstiloCorte (clasico | fade)
│       │   │   ├── comision.ts       # ReglaComision (fijo | porcentaje), vigencia, excepción por barbero
│       │   │   ├── venta.ts          # VentaBorrador, LineaVenta, Desglose, MetodoPago
│       │   │   ├── cita.ts           # Cita, EstadoCita (pendiente, confirmada, atendida, no_llego, cancelada)
│       │   │   ├── horario.ts        # HorarioSucursal, HorarioBarbero, Bloqueo
│       │   │   └── reporte.ts        # Periodo, ResumenReporte, filas por barbero/método/servicio
│       │   ├── pricing/
│       │   │   ├── precios.ts        # precio según estilo (precio_min = clásico, precio_max = fade)
│       │   │   ├── comisiones.ts     # regla vigente y cálculo por línea
│       │   │   ├── juevesAmigos.ts   # 2 cortes de $149.50, 50% c/u, solo jueves
│       │   │   └── desglose.ts       # calcularDesglose(): subtotal, propina, total, comisiones
│       │   ├── schemas/              # Zod: validan el formulario en el front y el body en el back
│       │   │   ├── auth.schema.ts
│       │   │   ├── venta.schema.ts
│       │   │   ├── catalogo.schema.ts
│       │   │   ├── comision.schema.ts
│       │   │   ├── cita.schema.ts
│       │   │   ├── horario.schema.ts
│       │   │   └── barbero.schema.ts
│       │   ├── money.ts              # todo en centavos (enteros) + formato MXN
│       │   └── dates.ts              # America/Cancun, inicio/fin de día, semana y mes
│       └── tests/
│           ├── desglose.test.ts
│           ├── comisiones.test.ts
│           └── juevesAmigos.test.ts
│
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts                # react, tailwind, vite-plugin-pwa, proxy /api → backend
│   ├── index.html                    # lang="es", meta PWA, theme-color
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── icons/                    # pwa-192.png, pwa-512.png, maskable-512.png
│   │   ├── assets/                   # SVG extraídos del Figma (marca, avatares, candados, etc.)
│   │   └── fonts/                    # Montserrat .woff2 (ya no desde URLs de Figma)
│   └── src/
│       ├── main.tsx
│       ├── index.css                 # Tailwind, @theme (breakpoint 1200px), animaciones .mks-*
│       ├── vite-env.d.ts
│       ├── app/
│       │   ├── App.tsx
│       │   ├── router.tsx            # "/" = terminal POS · "/admin/*" = panel del dueño
│       │   ├── providers.tsx         # QueryClientProvider, AuthProvider
│       │   └── RequireOwner.tsx      # protege /admin/*
│       ├── features/
│       │   ├── pos/                  # Terminal del barbero (Figma 01–06)
│       │   │   ├── PosApp.tsx        # cambia de pantalla por estado (flujo de mostrador)
│       │   │   ├── context/
│       │   │   │   └── PosStoreContext.tsx   # barbero activo, borrador, pantalla actual
│       │   │   ├── hooks/
│       │   │   │   ├── useInactivityTimer.ts # cierre a los 120 s
│       │   │   │   ├── useSaleDraft.ts
│       │   │   │   └── useBarberHome.ts      # ventas de hoy, comisión semanal, citas
│       │   │   ├── screens/
│       │   │   │   ├── BarberListScreen.tsx  # 01
│       │   │   │   ├── PinEntryScreen.tsx    # 02
│       │   │   │   ├── BarberHomeScreen.tsx  # 03
│       │   │   │   ├── RegisterSaleScreen.tsx# 04
│       │   │   │   ├── SaleSummaryScreen.tsx # 05, 05b (sin conexión) y Jueves compartido
│       │   │   │   └── SaleSavedScreen.tsx   # 06
│       │   │   └── components/
│       │   │       ├── BarberCard.tsx
│       │   │       ├── PinDots.tsx
│       │   │       ├── AppointmentRow.tsx
│       │   │       ├── CatalogTabs.tsx       # Servicios / Paquetes / Jueves de Amigos
│       │   │       ├── CutStyleSelector.tsx  # Clásico / Fade
│       │   │       ├── CatalogGrid.tsx
│       │   │       ├── CatalogItemCard.tsx
│       │   │       ├── CartPanel.tsx
│       │   │       ├── CartLine.tsx
│       │   │       ├── AppointmentLinkSelect.tsx
│       │   │       ├── PaymentMethodSelector.tsx
│       │   │       ├── TipSelector.tsx
│       │   │       ├── JuevesSplitSelector.tsx
│       │   │       ├── MobileCartBar.tsx
│       │   │       ├── CartBottomSheet.tsx
│       │   │       ├── OfflineBanner.tsx
│       │   │       └── SaveCountdown.tsx
│       │   └── admin/                # Panel del dueño (Figma "Dueño 01–08" + modales)
│       │       ├── AdminLayout.tsx   # menú lateral + barra superior
│       │       ├── components/
│       │       │   ├── Sidebar.tsx
│       │       │   ├── BranchSelector.tsx
│       │       │   ├── PeriodFilter.tsx      # Hoy / Semana / Mes / Rango
│       │       │   ├── AgendaWeekGrid.tsx
│       │       │   └── AgendaDayColumns.tsx
│       │       ├── hooks/                    # TanStack Query por recurso
│       │       │   ├── useReports.ts
│       │       │   ├── useBarbers.ts
│       │       │   ├── useAgenda.ts
│       │       │   ├── useCatalog.ts
│       │       │   ├── useCommissions.ts
│       │       │   ├── useSchedules.ts
│       │       │   └── useSalesReview.ts
│       │       ├── pages/
│       │       │   ├── OwnerLoginPage.tsx    # Dueño 01
│       │       │   ├── ReportsPage.tsx       # Dueño 02
│       │       │   ├── BarbersPage.tsx       # Dueño 03
│       │       │   ├── AgendaPage.tsx        # Dueño 04
│       │       │   ├── CatalogPage.tsx       # Dueño 05
│       │       │   ├── CommissionsPage.tsx   # Dueño 06
│       │       │   ├── SchedulesPage.tsx     # Dueño 07
│       │       │   └── SalesReviewPage.tsx   # Dueño 08
│       │       └── modals/
│       │           ├── ProtectedAccessModal.tsx    # pide contraseña del dueño
│       │           ├── ChangePasswordModal.tsx
│       │           ├── BarberFormModal.tsx         # nuevo y editar barbero
│       │           ├── DeactivateBarberModal.tsx
│       │           ├── ResetPinModal.tsx           # restablecer / desbloquear PIN
│       │           ├── CatalogItemFormModal.tsx    # agregar y editar servicio o paquete
│       │           ├── DeactivateCatalogItemModal.tsx
│       │           ├── CommissionRuleModal.tsx     # regla general o excepción
│       │           ├── AssignRuleModal.tsx         # ventas con comisión $0
│       │           ├── VoidSaleModal.tsx           # motivo obligatorio
│       │           ├── AppointmentDetailModal.tsx  # aquí se marca "No llegó"
│       │           ├── NewAppointmentModal.tsx
│       │           ├── BlockFormModal.tsx          # descanso o ausencia
│       │           ├── CustomRangeModal.tsx
│       │           ├── ExportModal.tsx             # Excel o PDF
│       │           ├── AgendaDatePicker.tsx
│       │           └── BarberFilterPicker.tsx
│       ├── shared/
│       │   ├── components/
│       │   │   ├── TopBar.tsx
│       │   │   ├── Button.tsx
│       │   │   ├── Modal.tsx         # con focus trap
│       │   │   ├── ConfirmDialog.tsx
│       │   │   ├── NumericKeypad.tsx # lo usan el PIN y la propina
│       │   │   ├── Skeleton.tsx
│       │   │   ├── DataTable.tsx
│       │   │   ├── StatusBadge.tsx
│       │   │   ├── KpiCard.tsx
│       │   │   ├── EmptyState.tsx
│       │   │   └── Assets.tsx        # componentes de los SVG
│       │   ├── hooks/
│       │   │   └── useOnlineStatus.ts
│       │   └── lib/
│       │       └── cn.ts
│       ├── services/                 # llamadas HTTP (fetch con credentials: "include")
│       │   ├── api.ts                # base, manejo de errores y 401
│       │   ├── auth.service.ts
│       │   ├── barberos.service.ts
│       │   ├── catalogo.service.ts
│       │   ├── comisiones.service.ts
│       │   ├── horarios.service.ts
│       │   ├── citas.service.ts
│       │   ├── ventas.service.ts
│       │   └── reportes.service.ts
│       └── data/
│           └── ventasRepo.ts         # capa local: hoy llama a ventas.service; si contratan offline, Dexie
│
└── backend/
    ├── package.json
    ├── tsconfig.json
    ├── vitest.config.ts
    ├── .env.example                  # DATABASE_URL, SESSION_SECRET, WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID,
    │                                 # WHATSAPP_VERIFY_TOKEN, WHATSAPP_APP_SECRET, APP_TIMEZONE, PORT, NODE_ENV
    ├── db/
    │   ├── migrations/               # SQL en orden; ajustar nombres a la BD v2 (Lucid)
    │   │   ├── 001_extensiones.sql           # btree_gist, pgcrypto
    │   │   ├── 002_sucursales_usuarios.sql   # + sesiones
    │   │   ├── 003_catalogo.sql              # servicios (tipo, precio_min/max), paquete_servicios
    │   │   ├── 004_comisiones.sql            # reglas con daterange + exclusión
    │   │   ├── 005_clientes_citas.sql        # citas con tstzrange + exclusión, grupo_id
    │   │   ├── 006_horarios_bloqueos.sql
    │   │   ├── 007_ventas.sql                # ventas, venta_items, anulación, comisión congelada
    │   │   ├── 008_bot.sql                   # bot_sesiones
    │   │   ├── 009_triggers.sql              # precio clásico/fade, Jueves solo jueves
    │   │   └── 010_vistas_reportes.sql       # excluyen anuladas
    │   └── seeds/
    │       ├── 001_sucursal_usuarios.sql     # Sucursal Principal, Carlos (dueño), Mateo, Diego
    │       ├── 002_catalogo.sql              # 11 servicios, 9 paquetes, Jueves de Amigos (como en Figma)
    │       ├── 003_reglas_comision.sql       # fade $100, clásico $80, 50% el resto
    │       └── 004_horarios.sql              # 11:00–20:00; Carlos 11–14:30; barberos 14:30–20
    ├── scripts/
    │   ├── migrate.ts                # corre las .sql pendientes y las anota en schema_migrations
    │   └── seed.ts
    ├── src/
    │   ├── server.ts                 # conecta a la BD y hace app.listen
    │   ├── app.ts                    # helmet, cookies, json con rawBody, rutas /api, estáticos del front
    │   ├── config/
    │   │   ├── env.ts                # valida variables con Zod
    │   │   └── database.ts           # Pool de pg
    │   ├── middlewares/
    │   │   ├── auth.middleware.ts        # sesión desde cookie httpOnly
    │   │   ├── requireRole.middleware.ts # dueño / barbero
    │   │   ├── stepUp.middleware.ts      # acceso protegido (reportes, anulaciones, configuración)
    │   │   ├── validate.middleware.ts    # usa los schemas de @mks/shared
    │   │   ├── rateLimit.middleware.ts   # login y PIN
    │   │   └── error.middleware.ts
    │   ├── routes/
    │   │   ├── index.ts              # monta todo bajo /api
    │   │   ├── auth.routes.ts        # login dueño, PIN, logout, cambiar contraseña
    │   │   ├── barberos.routes.ts
    │   │   ├── catalogo.routes.ts
    │   │   ├── comisiones.routes.ts
    │   │   ├── horarios.routes.ts
    │   │   ├── citas.routes.ts
    │   │   ├── ventas.routes.ts      # crear, anular, por revisar, asignar regla
    │   │   ├── reportes.routes.ts    # resumen + exportar Excel/PDF
    │   │   └── whatsapp.routes.ts    # GET verificación, POST eventos
    │   ├── controllers/              # uno por ruta: *.controller.ts
    │   ├── services/
    │   │   ├── auth.service.ts
    │   │   ├── barberos.service.ts
    │   │   ├── catalogo.service.ts
    │   │   ├── comisiones.service.ts     # regla vigente + excepción + congelado
    │   │   ├── disponibilidad.service.ts # horarios libres (lo usan agenda y bot)
    │   │   ├── citas.service.ts
    │   │   ├── ventas.service.ts         # transacción: venta + líneas + cita atendida
    │   │   ├── reportes.service.ts
    │   │   ├── export/
    │   │   │   ├── excel.ts
    │   │   │   └── pdf.ts
    │   │   └── bot/
    │   │       ├── webhook.ts            # valida X-Hub-Signature-256
    │   │       ├── flujo.ts              # estados de bot_sesiones
    │   │       ├── mensajes.ts           # botones (máx 3) y listas (máx 10)
    │   │       └── whatsapp.client.ts    # llamadas a la Cloud API
    │   ├── repositories/             # SQL con pg, uno por tabla o grupo
    │   │   ├── usuarios.repository.ts
    │   │   ├── sesiones.repository.ts
    │   │   ├── servicios.repository.ts
    │   │   ├── reglasComision.repository.ts
    │   │   ├── horarios.repository.ts
    │   │   ├── bloqueos.repository.ts
    │   │   ├── clientes.repository.ts
    │   │   ├── citas.repository.ts
    │   │   ├── ventas.repository.ts
    │   │   ├── botSesiones.repository.ts
    │   │   └── reportes.repository.ts
    │   ├── lib/
    │   │   ├── password.ts           # hash de contraseña y PIN
    │   │   ├── tokens.ts             # tokens de sesión aleatorios
    │   │   ├── errors.ts             # AppError con código HTTP
    │   │   └── logger.ts
    │   └── types/
    │       └── express.d.ts          # req.user, req.rawBody
    └── tests/
        ├── unit/                     # disponibilidad, comisiones con excepción
        └── integration/              # ventas.api.test.ts, auth.api.test.ts (BD de prueba)
```

**Librerías propuestas:**
- **Frontend:** react, react-dom, react-router, @tanstack/react-query, tailwindcss + @tailwindcss/vite, vite-plugin-pwa.
- **Backend:** express, pg, zod, cookie-parser, helmet, express-rate-limit, argon2 (o bcrypt), exceljs, pdfkit, pino.
- **Pruebas:** vitest, @testing-library/react, supertest.

**Del prototipo de Figma Make:**
- `types/pos.ts` y `data/catalog.ts` (cálculo) pasan a `packages/shared`.
- `screens/*` y `PosStoreContext` pasan a `features/pos/`.
- `components/shared/*` y `Assets.tsx` pasan a `frontend/src/shared/`.
- `initialState.ts` pasa a `db/seeds`; se quitan el PIN demo y `DemoControlsWidget`.

**Orden sugerido:**
1. `packages/shared` con pruebas.
2. Migraciones y seeds.
3. Auth (dueño y PIN).
4. Terminal del barbero contra la API.
5. Panel del dueño.
6. Bot.

## Base de datos

Propuesta v1 (reemplazada por la v2, ver abajo): `Base_de_datos___Sistema_de_barber_a_propuesta.pdf` (22 tablas: sucursales, usuarios, citas, ventas, comisiones, bot, etc.).

Cambios recomendados (pendientes de que el equipo los apruebe):

1. `clientes`: un solo PK (`id`); `telefono_whatsapp` queda solo como UNIQUE.
2. `bot_sesiones`: clave `(sucursal_id, telefono_whatsapp)`, sin FK a `clientes` (alguien puede escribir sin ser cliente todavía).
3. `citas`: restricción de exclusión para que un barbero no tenga dos citas encimadas.
4. `ventas`: agregar `anulada_en`, `anulada_por` y `motivo_anulacion`.
5. `reglas_comision`: evitar dos reglas vigentes para el mismo servicio y barbero en las mismas fechas.
6. `servicios` y `reglas_comision`: `sucursal_id` opcional (nulo = aplica a todas).
7. `usuarios`: `password_hash` para el dueño, `pin_hash` para barberos, contador de intentos fallidos y bloqueo (login propio).
8. `cita_servicios`: PK propio (`id`), por si un servicio se repite en la misma cita.
9. (9 dic) `servicios`: `precio_min` y `precio_max` en vez de un solo precio, `se_vende_solo` (pigmentación y toalla fría = falso) y duración propia en paquetes (no calculada).
10. (9 dic) Promociones: tipo de servicio "promoción" (o tabla aparte) con días válidos (jueves), cantidad de servicios (2) y precio ($299).
11. (9 dic) `citas`: `grupo_id` opcional para las dos citas de Jueves de Amigos.
12. (9 dic) `venta_items`: precio cobrado validado contra el rango del servicio (CHECK o función).

**BD v2 (revisada el 15 dic):** `Base de datos – Sistema de barbería (v2).pdf`, 20 tablas (hecha en Lucid). Ya trae los 12 cambios de arriba, más `configuracion_sucursal`, `horarios_sucursal`, `usuario_sucursal`, `sesiones` (dueño/tablet), `dispositivos`, `mensajes_whatsapp`, `recordatorios` (extra), `ventas.requiere_revision`, `venta_items.barbero_id` y la comisión congelada por línea.

Ajustes sugeridos a la v2 (pendientes de que el equipo los apruebe):

1. `reglas_comision`: la exclusión sin traslape no detecta dos reglas generales, porque `usuario_id`/`sucursal_id` nulos no son "iguales" en PostgreSQL. Usar `coalesce(...)` con un UUID fijo dentro del `EXCLUDE`.
2. `citas`: que el `EXCLUDE` sea solo `WHERE estado IN ('pendiente','confirmada')`; si no, una cita cancelada bloquea el lugar.
3. `usuarios`: separar los intentos y el bloqueo del PIN y de la contraseña (`intentos_pin`, `pin_bloqueado_en`, `intentos_password`, `password_bloqueado_en`). Carlos tiene los dos: si falla el PIN no debe bloquearse su contraseña, y los desbloquea gente distinta (el dueño el PIN, el equipo la contraseña).
4. `sesiones`: agregar `acceso_protegido_hasta timestamptz` para el acceso protegido de 10 min (reportes y ventas anuladas).
5. `ventas`: agregar `folio` legible ("MKS-0248", como en Figma) que asigna el servidor al sincronizar (secuencia por sucursal), y `revisada_en` / `revisada_por` para cuando el dueño asigna la regla.
6. `servicios.dias_validos`: permitirlo en cualquier servicio (nulo = todos los días que abre), porque el Catálogo de Figma tiene "Días disponibles" en todos.
7. CHECKs: `fin > inicio` en citas y bloqueos, `hora_fin > hora_inicio` en horarios, y anulación completa o vacía (`anulada_en`, `anulada_por` y `motivo_anulacion` juntos).
8. Decidir si `horarios_sucursal` manda (los turnos deben caber dentro) o se calcula de los turnos, como dice Figma ("cálculo automático").
9. Dinero: la BD usa `numeric(10,2)` y la app centavos enteros. Convertir en los repositorios (`pg` regresa `numeric` como texto).

## Pendientes con el cliente

Resueltas el 9 dic: catálogo con precios y duraciones, comisión de fade/clásico/niño, servicios adicionales del 50%, comisión de paquetes, duraciones de paquetes, horario (11:00–20:00) y número del bot.

Siguen pendientes (la lista completa con la opción por defecto está en el documento de alcance):

1. Cuando tú cortas, ¿todo es para el negocio?
2. Propinas: ¿se anotan o no?
3. ¿Pago mixto (efectivo + tarjeta)?
4. ¿Hasta cuántas horas antes se puede cancelar o reprogramar? (no preguntar todavía; va con el extra)
5. Si el cliente no llega en los 10 minutos, ¿se libera el lugar automáticamente?
6. ¿Cuándo se manda el recordatorio? (no preguntar todavía)
7. ¿Quién anota los descansos?
8. ¿Solo tú anulas ventas?
9. Nueva sucursal: ¿mismos precios y comisiones? ¿Los barberos rotan? ¿Un número de WhatsApp por sucursal o uno para las dos?
10. Reportes: ¿Excel, PDF o los dos? (el diseño de Figma trae los dos; se construyen ambos)
11. Confirmar que él compra la tablet (Android, no iPad).
12. Qué días abre la barbería y qué días descansa cada barbero.
13. ¿"Limpieza profunda" y "limpieza facial 3 en 1" son el mismo servicio?
14. ¿Ver los cortes de niño aparte en reportes?
15. Jueves de Amigos: ¿vale para fade y clásico? ¿Con dos barberos cada uno se lleva la mitad ($74.75)?
16. ~~Paquetes: ¿el precio alto del rango es cuando el corte es fade?~~ Resuelto 11 dic: sí, +$20 (aprobó el prototipo).
17. El 998 385 0240, ¿está en WhatsApp Business o en WhatsApp normal? ¿Quieren seguir contestando desde el celular?

Decisiones del equipo (con recomendación):

- **Comisión de un paquete:** regla propia del paquete. Confirmado por el cliente el 9 dic: 50% del precio cobrado.
- **Catálogo y comisiones por sucursal:** agregar `sucursal_id` opcional desde ya en `servicios` y `reglas_comision` (nulo = aplica a todas).
- **Sin regla de comisión vigente:** no bloquear la venta (la tablet puede estar sin internet); registrar con comisión 0 y marcarla para que el dueño la revise. La app obliga a crear la regla general al dar de alta un servicio.
- **Propinas:** campo opcional en la tablet, según la respuesta del cliente.
- **PIN sin internet:** la tablet guarda solo el hash del PIN. Es para identificar al barbero, no seguridad fuerte; lo sensible (reportes, anulaciones, configuración) pide la contraseña del dueño y conexión.
- **Qué incluye la mensualidad:** dejar por escrito el soporte incluido (corrección de errores, respaldos, renovar dominio, mantener Meta y el número, cambios chicos de catálogo) con un tope de horas al mes, y qué no (funciones nuevas, excedente de mensajes, equipo). Agregar cláusula de ajuste si sube el dólar (Railway cobra en USD). Con $600 el margen es chico.
- **Precio del extra recordatorios + cancelar/reprogramar** y recálculo del paquete de ampliación.
- **Descanso al momento (lo pidió un barbero el 15 dic):** los descansos no siempre son a la hora planeada. Se agrega en la tablet, en el inicio del barbero, un botón "Tomar descanso" con 15, 30, 45 o 60 min que empieza en ese momento, y "Terminar descanso" para volver antes. Se guarda como un bloqueo de agenda (el mismo de Horarios y bloqueos), así el bot y "Nueva cita" ya no ofrecen esas horas. Si cae encima de una cita ya agendada, no se bloquea: avisa ("Tienes a Juan Pérez a las 15:30") y la cita se queda; el dueño la ve en la agenda. El dueño también puede poner o quitar descansos desde Agenda y Horarios. Responde en parte el pendiente 7 (quién anota los descansos). En la BD, `bloqueos_agenda` necesita `tipo` (descanso/ausencia), `creado_por` y poder recortar `fin` al terminar antes. Se construye junto con Horarios y bloqueos.

## Plan de arranque (sin esperar respuestas)

1. Iniciar ya la verificación de Meta Business y conseguir el número de prueba (puede tardar días o semanas).
2. Repositorio, proyecto en Railway (PostgreSQL + API + PWA; ambientes de desarrollo y producción) y la PWA base instalable.
3. Tablas núcleo: sucursales, usuarios, servicios, reglas de comisión, ventas y venta_items.
4. Login del dueño, cambio de barbero con PIN, catálogo de servicios y reglas de comisión.
5. Registro de servicios con cálculo de comisión (en línea) y reporte semanal.
6. Guardar ventas a través de una capa de datos local para poder agregar el modo offline sin reescribir.
7. Webhook de WhatsApp que conteste un mensaje de prueba.
8. Cargar el catálogo real (seed) a partir de la sección Catálogo.
9. Demo al cliente al final de la semana 2: registrar un servicio en la tablet y ver la comisión y el reporte.

No construir hasta tener respuestas: precios por sucursal, cancelar/reprogramar y sincronización offline.

## Costos de operación (mensual, MXN, actualizado 10 dic 2026)

| Concepto | Costo |
|---|---|
| Railway Pro ($20 USD con $20 de uso incluidos; BD + hosting; respaldos y PITR) | ~$380 (a ~$19 por dólar) |
| Dominio comprado en Railway (pago anual prorrateado; precio exacto según terminación) | ~$25 |
| WhatsApp bot (1,000 mensajes de servicio gratis al mes por número, luego ~$0.16 c/u; tope de 2,000 incluidos) | $0 a ~$160 |
| **Total** | **~$405 a $565** (mensualidad $600) |

Margen: ~$35 a $195 al mes. Riesgos: que suba el dólar o que el uso de Railway pase de los $20 USD incluidos (poner alertas de uso). La mensualidad debe decir que incluye hasta 2,000 mensajes del bot al mes; el excedente se cobra a costo. Los recordatorios (si se contratan) usan plantillas de pago y suben la cuota.

## Bitácora

- **2026-12-01:** primeros audios del cliente; se definen los dos módulos (punto de venta y bot) y el stack, y se arma la cotización interna con tres paquetes.
- **2026-12-03:** el cliente acepta el Paquete Estándar y responde las preguntas de requisitos. El equipo presenta la propuesta v1 de la BD y se revisa. Se decide hacer el modo sin internet como PWA offline. El equipo define reglas de negocio y decisiones pendientes; se arma la segunda ronda de preguntas, los precios de los extras y el plan de arranque. Se decide login propio (incluido, sin costo extra) y pedirle al cliente su catálogo completo. Se entrega al equipo `Plan_Proyecto_Barberia.pdf`.
- **2026-12-06:** reportes completos quedan incluidos sin costo por ahora; recordatorios + cancelar/reprogramar pasan a ser un solo extra. Se arma el documento de alcance y requerimientos funcionales.
- **2026-12-09:** el cliente manda su catálogo (11 servicios, 9 paquetes, promoción Jueves de Amigos), comisiones (paquetes al 50% del precio), duraciones, horario (11:00–20:00) y el número del bot (998 385 0240). Se actualizan el documento de alcance (60 RF, 18 reglas, 17 pendientes) y este archivo. Se aclara qué cubre la mensualidad (sin Gemini) y se propone comprar el dominio en Cloudflare a nombre del cliente.
- **2026-12-10:** la mensualidad queda en **$600 MXN** (prácticamente solo los servicios). Se deja Supabase: BD y hosting van todos en **Railway con plan Pro**. Se llena la documentación técnica interna en Google Docs ("documento barberia", portada con los 4 integrantes, 30 tablas).
- **2026-12-10 (tarde):** el dominio se comprará desde el mismo Railway, ya no en Cloudflare. Se actualiza el documento técnico.
- **2026-12-11:** el cliente aprueba el prototipo (Figma Make) y el diseño de Figma. Paquetes como en Figma (precio clásico/fade, nuevos contenidos con barba). El dueño edita catálogo, paquetes, precios y comisiones desde su panel. Se anota que el barbero no marca "No llegó". El equipo crea la BD v2 (20 tablas, en Lucid). Se actualiza el documento técnico.
- **2026-12-12:** se define la estructura completa del repo (monorepo con `@mks/shared`, frontend por áreas `pos`/`admin` según el Figma, backend en capas con módulos del panel del dueño, export Excel/PDF y bot).
- **2026-12-12 (tarde):** se crean las carpetas del repo y la base del frontend (React 19, Vite, Tailwind 4, PWA) con Node 24. `packages/shared` y `backend` quedan solo con su `package.json` y carpetas vacías.
- **2026-12-12 (noche):** base visual del frontend en `feature/front-base`, sacada del código del Figma Make: Montserrat local, paleta `zinc` de Tailwind (es la del diseño), 11 SVG con nombre legible (los otros 10 eran copias) y componentes `Button`, `TopBar`, `Modal`, `NumericKeypad`, `Skeleton`, `Icono` y `MarcaMks`. Rutas `/` y `/admin` (esta última todavía sin proteger).
- **2026-12-12 (acceso del barbero):** lista de barberos y PIN en `feature/pos-acceso`, con bloqueo a los 5 intentos. Mientras no hay API responde `frontend/src/services/mock/barberos.mock.ts` (PIN de prueba 1234). Se quitó de la pantalla el texto "PIN de demostración".
- **2026-12-12 (inicio del barbero):** pantalla 03 en `feature/pos-inicio`: ventas de hoy, comisión de la semana, citas del día y cierre a los 2 minutos sin actividad (aviso en los últimos 30 s). En `@mks/shared` quedan `formatoMXN` (dinero en centavos), `formatoHora` (hora de Cancún) y los tipos `Cita` y `ResumenBarbero`. Datos simulados en `inicio.mock.ts`.
- **2026-12-12 (venta del barbero):** pantallas 04, 05, 05b y 06 en `feature/pos-venta`, con el reparto de Jueves de Amigos en modal (como en Figma). El cálculo de precios y comisiones está en `packages/shared/src/pricing/desglose.ts` y **se queda** cuando exista la API: el front lo usa para la vista previa y el backend para decidir lo que guarda. Lo que se borra es `frontend/src/services/mock/`. La tablet manda la venta sin montos (`VentaNueva`) y con su propio UUID. El servidor dice si la promoción está disponible hoy (`disponibleHoy`); en el mock siempre lo está para poder revisarla.
- **2026-12-15 (panel del dueño, base):** en `feature/admin-base`: login del dueño (`/admin/login`), protección del panel, menú lateral (en celular, fila deslizable), barra superior y Reportes (Dueño 02) con Hoy/Semana/Mes/Rango, totales, desglose por barbero, métodos de pago y más vendidos. Decisiones: el **acceso protegido** (reportes y ventas anuladas) vuelve a pedir la contraseña solo si pasaron más de 10 min (`MINUTOS_ACCESO_PROTEGIDO`); al iniciar sesión ya cuenta, para no pedirla dos veces seguidas. "Cambiar a modo Barbero (POS)" **cierra la sesión del dueño** (tablet compartida). La semana del reporte va de lunes a domingo. Se quitaron "Probar sin datos" y los textos de prototipo; el selector de sucursal queda como etiqueta hasta que se contrate la segunda. Exportar Excel/PDF muestra el modal pero la descarga espera al backend. Las demás secciones del menú muestran "se construye en la siguiente entrega". Datos simulados en `services/mock/dueno.mock.ts` y `reportes.mock.ts`.
- **2026-12-15 (Barberos):** Dueño 03 en `feature/admin-barberos`: tabla de activos y desactivados, nuevo/editar barbero, restablecer/desbloquear PIN (con confirmación), desactivar y cambiar la contraseña del dueño. Cambios contra Figma: el rol no se elige (solo hay un dueño y entra con contraseña); el PIN solo se pide al crear (después, "Restablecer PIN"), por eso no está en Editar; el turno es entrada y salida y se aplica a todos los días (por día se edita en Horarios); el dueño no tiene "Desactivar"; los desactivados tienen "Reactivar"; desactivar avisa si el barbero tiene citas pendientes. La contraseña nueva pide mínimo 8 caracteres. Lo que cambia el dueño se ve en la tablet (mismo mock) hasta recargar.
- **2026-12-15 (Agenda):** Dueño 04 en `feature/admin-agenda`: vista Día (columna por barbero, franjas grises fuera de turno, marcas de 5 min) y vista Semana (tocar un día abre su vista Día), flechas y selector de fecha, filtro por barbero, detalle de cita (marcar atendida, "No llegó" solo pasados los 10 min de tolerancia, cancelar con confirmación) y nueva cita que solo ofrece horas libres. La regla de horas libres vive en `@mks/shared` (`horariosLibres`) para que el backend use la misma. Las citas canceladas y "no llegó" se ven punteadas y ya no apartan el lugar. Las citas del panel y de la tablet son la misma lista (`citas.mock.ts`). Pendiente: descansos (llegan con Horarios), Jueves de Amigos desde el panel y reprogramar. Horario de la sucursal 11:00–20:00 todos los días hasta que el cliente diga qué días abre. En desarrollo, `VITE_SIN_ACCESO_PROTEGIDO=true` en `frontend/.env.development.local` apaga la contraseña de las secciones con candado.
- **2026-12-15 (Catálogo):** Dueño 05 en `feature/admin-catalogo`: pestañas Servicios, Paquetes (incluye Jueves de Amigos como promoción) e inactivos; agregar, editar, desactivar y reactivar. Cambios contra Figma: el tipo se elige al crear y no se cambia después; los adicionales y cortes tienen un solo precio (solo los paquetes tienen clásico y fade); los cortes piden su estilo; lo que incluye un paquete se marca de una lista con el corte y los adicionales del catálogo (como `paquete_servicios`), más un campo "Otros" para lo que no se vende suelto (pigmentación, toalla fría, limpieza facial 3 en 1); el texto de la tablet se arma solo y se actualiza si cambia el nombre de un servicio; los días disponibles son botones por día ("Todos" por defecto, porque falta saber qué días abre). Al agregar se pide la comisión (regla general desde hoy), para no vender con comisión $0. Las reglas del formulario viven en `@mks/shared` (`validarItemCatalogo`, `pesosACentavos`). Lo que cambia el dueño se ve en la tablet y en "Nueva cita". Se anotó en Decisiones la idea del barbero de "Tomar descanso" al momento.
- **2026-12-15 (Comisiones):** Dueño 06 en `feature/admin-comisiones`: reglas generales (cortes por separado; adicionales y paquetes en una fila si todos tienen la misma regla), excepciones por barbero (se pueden quitar) e historial con quién la cambió. Cada regla tiene vigencia: al guardar una nueva, la anterior se cierra el día antes y nunca se tocan días pasados, así las ventas anteriores conservan su comisión; se puede programar una regla a futuro. La tablet ya cobra con la regla de hoy de cada barbero (primero su excepción, luego la general). La lógica (`reglaVigente`, `agregarRegla`, `terminarExcepcion`, `validarRegla`) vive en `@mks/shared` para que el backend use la misma. En la BD, `reglas_comision` necesita `vigente_hasta` (inclusive) y `creada_por`.
