import { Outlet } from "react-router";
import { AdminTopBar } from "./components/AdminTopBar";
import { MobileNav, Sidebar } from "./components/Sidebar";

/** Marco del panel del dueño: barra superior, menú lateral y la sección abierta. */
export function AdminLayout() {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-zinc-100">
      <AdminTopBar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
          <MobileNav />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
