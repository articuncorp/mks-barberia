import { Outlet } from "react-router";

/** Marco del panel del dueño. Aquí irán el menú lateral y la barra superior. */
export function AdminLayout() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <h1 className="text-3xl font-bold">Panel del dueño</h1>
      <Outlet />
    </main>
  );
}
