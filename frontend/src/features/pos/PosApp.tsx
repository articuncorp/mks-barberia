import type { Barbero } from "@mks/shared";
import { useState } from "react";
import { useNavigate } from "react-router";
import { TopBar } from "@/shared/components/TopBar";
import { nombreVisible } from "./nombreVisible";
import { BarberListScreen } from "./screens/BarberListScreen";
import { PinEntryScreen } from "./screens/PinEntryScreen";

type Screen =
  | { name: "barber-list" }
  | { name: "pin-entry"; barbero: Barbero }
  | { name: "barber-home"; barbero: Barbero };

/**
 * Terminal del barbero. Las pantallas cambian por estado y no por URL: en una tablet
 * compartida, "atrás" o recargar no debe regresar a la sesión de otro.
 */
export function PosApp() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState<Screen>({ name: "barber-list" });
  const goToList = () => setScreen({ name: "barber-list" });

  switch (screen.name) {
    case "barber-list":
      return (
        <BarberListScreen
          onSelect={(barbero) => setScreen({ name: "pin-entry", barbero })}
          onOwnerAccess={() => navigate("/admin")}
        />
      );
    case "pin-entry":
      return (
        <PinEntryScreen
          barbero={screen.barbero}
          onSuccess={() => setScreen({ name: "barber-home", barbero: screen.barbero })}
          onCancel={goToList}
        />
      );
    case "barber-home":
      // Provisional: la pantalla real va en feature/pos-inicio, con el cierre por inactividad.
      return (
        <div className="flex min-h-dvh flex-col">
          <TopBar
            barberName={nombreVisible(screen.barbero)}
            actionLabel="Cerrar sesión"
            onAction={goToList}
          />
          <main className="grid flex-1 place-items-center p-4">
            <h1 className="text-3xl font-bold">Hola, {screen.barbero.nombre}</h1>
          </main>
        </div>
      );
  }
}
