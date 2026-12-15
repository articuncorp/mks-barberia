import { createBrowserRouter, Navigate, type RouteObject } from "react-router";
import { PosApp } from "@/features/pos/PosApp";

// El panel del dueño se descarga aparte: la tablet no lo carga si nadie entra a él.
const pendiente = () =>
  import("@/features/admin/pages/PendingPage").then((m) => ({ Component: m.PendingPage }));

export const routes: RouteObject[] = [
  { path: "/", element: <PosApp /> },
  {
    path: "/admin/login",
    HydrateFallback: () => null,
    lazy: () =>
      import("@/features/admin/pages/OwnerLoginPage").then((m) => ({ Component: m.OwnerLoginPage })),
  },
  {
    path: "/admin",
    HydrateFallback: () => null,
    lazy: () => import("@/features/admin/AdminRoot").then((m) => ({ Component: m.AdminRoot })),
    children: [
      { index: true, element: <Navigate to="reportes" replace /> },
      {
        path: "reportes",
        lazy: () =>
          import("@/features/admin/pages/ReportsPage").then((m) => ({ Component: m.ReportsPage })),
      },
      // Se reemplazan por su página conforme se construyen.
      {
        path: "barberos",
        lazy: () =>
          import("@/features/admin/pages/BarbersPage").then((m) => ({ Component: m.BarbersPage })),
      },
      {
        path: "agenda",
        lazy: () => import("@/features/admin/pages/AgendaPage").then((m) => ({ Component: m.AgendaPage })),
      },
      {
        path: "catalogo",
        lazy: () => import("@/features/admin/pages/CatalogPage").then((m) => ({ Component: m.CatalogPage })),
      },
      {
        path: "comisiones",
        lazy: () =>
          import("@/features/admin/pages/CommissionsPage").then((m) => ({ Component: m.CommissionsPage })),
      },
      {
        path: "horarios",
        lazy: () => import("@/features/admin/pages/SchedulesPage").then((m) => ({ Component: m.SchedulesPage })),
      },
      { path: "ventas", lazy: pendiente },
      { path: "*", element: <Navigate to="/admin" replace /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
];

export const router = createBrowserRouter(routes);
