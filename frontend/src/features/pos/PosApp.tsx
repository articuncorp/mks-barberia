import type { Barbero } from "@mks/shared";
import { useState } from "react";
import { useNavigate } from "react-router";
import { BarberSession } from "./BarberSession";
import { BarberListScreen } from "./screens/BarberListScreen";
import { PinEntryScreen } from "./screens/PinEntryScreen";

type Screen =
  | { name: "barber-list" }
  | { name: "pin-entry"; barbero: Barbero }
  | { name: "session"; barbero: Barbero };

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
          onSuccess={() => setScreen({ name: "session", barbero: screen.barbero })}
          onCancel={goToList}
        />
      );
    case "session":
      return <BarberSession barbero={screen.barbero} onClose={goToList} />;
  }
}
