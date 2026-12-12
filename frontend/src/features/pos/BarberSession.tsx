import type { Barbero, Cita } from "@mks/shared";
import { useState } from "react";
import { TopBar } from "@/shared/components/TopBar";
import { useInactivityTimer } from "./hooks/useInactivityTimer";
import { BarberHomeScreen } from "./screens/BarberHomeScreen";

const INACTIVITY_TIMEOUT_SECONDS = 120;

type Screen = { name: "home" } | { name: "register-sale"; cita?: Cita };

/** Todo lo que pasa con un barbero ya dentro. Al cerrarse se pierde la venta a medias. */
export function BarberSession({ barbero, onClose }: { barbero: Barbero; onClose: () => void }) {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const secondsLeft = useInactivityTimer(INACTIVITY_TIMEOUT_SECONDS, onClose);

  switch (screen.name) {
    case "home":
      return (
        <BarberHomeScreen
          barbero={barbero}
          secondsLeft={secondsLeft}
          onNewSale={(cita) => setScreen({ name: "register-sale", cita })}
          onLogout={onClose}
        />
      );
    case "register-sale":
      // Provisional: la pantalla real va en feature/pos-venta.
      return (
        <div className="flex min-h-dvh flex-col">
          <TopBar
            barberName={barbero.nombre}
            inactivitySecondsLeft={secondsLeft}
            actionLabel="Volver al inicio"
            onAction={() => setScreen({ name: "home" })}
          />
          <main className="grid flex-1 place-items-center p-4 text-center">
            <h1 className="text-3xl font-bold">
              {screen.cita ? `Cobrar a ${screen.cita.clienteNombre}` : "Registrar venta"}
            </h1>
          </main>
        </div>
      );
  }
}
