import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ensureWolMaterialsLoaded } from "@/lib/wol";

type WolContextValue = {
  ready: boolean;
  loading: boolean;
  error: string | null;
};

const WolContext = createContext<WolContextValue>({
  ready: false,
  loading: true,
  error: null,
});

export function WolProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    ensureWolMaterialsLoaded()
      .then(() => {
        if (active) {
          setReady(true);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Erro ao carregar matérias WOL.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <WolContext.Provider value={{ ready, loading, error }}>{children}</WolContext.Provider>
  );
}

export function useWol() {
  return useContext(WolContext);
}
