import { useEffect, useState } from "react";
import { WORKSPACE_UPDATED_EVENT } from "@/lib/congregation";

/** Incrementa quando o horário da congregação é alterado (para invalidar `useAsync`). */
export function useWorkspaceRevision(): number {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const onUpdate = () => setRevision((n) => n + 1);
    window.addEventListener(WORKSPACE_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(WORKSPACE_UPDATED_EVENT, onUpdate);
  }, []);

  return revision;
}
