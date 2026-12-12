import { useEffect, useEffectEvent, useState } from "react";

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "scroll"] as const;

/**
 * Cuenta regresiva que se reinicia con cada toque, tecla o scroll. Devuelve los segundos que faltan.
 * Usa la hora de vencimiento y no un contador: si la tablet se duerme, al despertar ya venció.
 */
export function useInactivityTimer(timeoutSeconds: number, onTimeout: () => void): number {
  const [secondsLeft, setSecondsLeft] = useState(timeoutSeconds);
  const handleTimeout = useEffectEvent(onTimeout);

  useEffect(() => {
    let deadline = Date.now() + timeoutSeconds * 1000;
    let expired = false;

    const check = () => {
      if (expired) return;
      const remaining = Math.ceil((deadline - Date.now()) / 1000);
      setSecondsLeft(Math.max(0, remaining));
      if (remaining <= 0) {
        expired = true;
        handleTimeout();
      }
    };

    const onActivity = () => {
      // El toque que despierta la tablet no debe revivir una sesión vencida.
      if (Date.now() < deadline) deadline = Date.now() + timeoutSeconds * 1000;
      check();
    };

    const interval = setInterval(check, 1000);
    const options = { capture: true, passive: true };
    for (const event of ACTIVITY_EVENTS) window.addEventListener(event, onActivity, options);

    return () => {
      clearInterval(interval);
      for (const event of ACTIVITY_EVENTS) window.removeEventListener(event, onActivity, options);
    };
  }, [timeoutSeconds]);

  return secondsLeft;
}
