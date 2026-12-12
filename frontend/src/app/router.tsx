import { createBrowserRouter, Navigate } from "react-router";
import { PosApp } from "@/features/pos/PosApp";

export const router = createBrowserRouter([
  { path: "/", element: <PosApp /> },
  {
    // Se descarga aparte: la tablet no carga el panel del dueño si no entra a él.
    // Falta protegerlo con RequireOwner cuando exista el login.
    path: "/admin",
    HydrateFallback: () => null,
    lazy: async () => {
      const { AdminLayout } = await import("@/features/admin/AdminLayout");
      return { Component: AdminLayout };
    },
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
