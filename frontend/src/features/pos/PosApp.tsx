import { useNavigate } from "react-router";
import { TopBar } from "@/shared/components/TopBar";

/** Terminal del barbero. Aquí se irán mostrando las pantallas según el estado. */
export function PosApp() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar actionLabel="Acceso Dueño" onAction={() => navigate("/admin")} />
      <main className="grid flex-1 place-items-center p-4">
        <h1 className="text-3xl font-bold">Terminal del barbero</h1>
      </main>
    </div>
  );
}
