import { calcularDesglose, type Barbero, type Cita, type VentaGuardada } from "@mks/shared";
import { useState } from "react";
import { useCatalogo } from "./hooks/useCatalogo";
import { useInactivityTimer } from "./hooks/useInactivityTimer";
import { createDraft } from "./saleDraft";
import { BarberHomeScreen } from "./screens/BarberHomeScreen";
import { RegisterSaleScreen } from "./screens/RegisterSaleScreen";
import { SaleSavedScreen } from "./screens/SaleSavedScreen";
import { SaleSummaryScreen } from "./screens/SaleSummaryScreen";

const INACTIVITY_TIMEOUT_SECONDS = 120;

type Screen =
  | { name: "home" }
  | { name: "register-sale" }
  | { name: "sale-summary" }
  | { name: "sale-saved"; venta: VentaGuardada };

/** Todo lo que pasa con un barbero ya dentro. Al cerrarse se pierde la venta a medias. */
export function BarberSession({ barbero, onClose }: { barbero: Barbero; onClose: () => void }) {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [draft, setDraft] = useState(() => createDraft());
  const catalogo = useCatalogo(barbero.id);
  const secondsLeft = useInactivityTimer(INACTIVITY_TIMEOUT_SECONDS, onClose);

  const desglose = calcularDesglose({
    items: draft.itemIds.flatMap((id) => catalogo.data?.find((item) => item.id === id) ?? []),
    estilo: draft.estilo,
    propinaCentavos: draft.propinaCentavos,
    compartida: draft.companeroId !== null,
  });

  const startSale = (cita?: Cita) => {
    setDraft(createDraft(cita));
    setScreen({ name: "register-sale" });
  };

  switch (screen.name) {
    case "home":
      return (
        <BarberHomeScreen
          barbero={barbero}
          secondsLeft={secondsLeft}
          onNewSale={startSale}
          onLogout={onClose}
        />
      );
    case "register-sale":
      return (
        <RegisterSaleScreen
          barbero={barbero}
          draft={draft}
          desglose={desglose}
          secondsLeft={secondsLeft}
          onDraftChange={setDraft}
          onReview={() => setScreen({ name: "sale-summary" })}
          onBack={() => setScreen({ name: "home" })}
        />
      );
    case "sale-summary":
      return (
        <SaleSummaryScreen
          barbero={barbero}
          draft={draft}
          desglose={desglose}
          secondsLeft={secondsLeft}
          onEdit={() => setScreen({ name: "register-sale" })}
          onSaved={(venta) => setScreen({ name: "sale-saved", venta })}
        />
      );
    case "sale-saved":
      return <SaleSavedScreen venta={screen.venta} onClose={onClose} />;
  }
}
