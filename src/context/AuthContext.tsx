import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { roleFromEmail, type UserRole } from "@/lib/roles";
import {
  createWorkspace as persistWorkspace,
  getWorkspace,
  updateWorkspaceSchedule as persistScheduleUpdate,
  type CreateWorkspaceInput,
  type UpdateWorkspaceScheduleInput,
  type Workspace,
} from "@/lib/congregation";
import { adminService } from "@/admin/adminService";

interface SessionUser {
  name: string;
  role: UserRole;
  email?: string;
  personalCode?: string;
  congregation?: string;
}

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  demoMode: boolean;
  isAdmin: boolean;
  workspace: Workspace | null;
  hasWorkspace: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithCodes: (joinCode: string, personalCode: string) => Promise<void>;
  createWorkspace: (input: CreateWorkspaceInput) => Promise<Workspace>;
  updateWorkspaceSchedule: (input: UpdateWorkspaceScheduleInput) => Promise<Workspace>;
  signOut: () => Promise<void>;
}

const DEMO_KEY = "jw-app:demo-session";
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((u: SessionUser | null) => {
    if (u) localStorage.setItem(DEMO_KEY, JSON.stringify(u));
    else localStorage.removeItem(DEMO_KEY);
    setUser(u);
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (active && data.session?.user) {
          const u = data.session.user;
          setUser({
            email: u.email ?? "",
            name: (u.user_metadata?.name as string) ?? u.email ?? "",
            role: (u.user_metadata?.role as UserRole) ?? roleFromEmail(u.email ?? ""),
          });
        }
        supabase.auth.onAuthStateChange((_e, session) => {
          if (!active) return;
          if (session?.user) {
            setUser({
              email: session.user.email ?? "",
              name:
                (session.user.user_metadata?.name as string) ??
                session.user.email ??
                "",
              role:
                (session.user.user_metadata?.role as UserRole) ??
                roleFromEmail(session.user.email ?? ""),
            });
          } else {
            setUser(null);
          }
        });
      } else {
        const ws = getWorkspace();
        if (active) setWorkspace(ws);
        const raw = localStorage.getItem(DEMO_KEY);
        if (raw && active) {
          // A sessão só faz sentido se existir um workspace; caso contrário,
          // descartamos para mostrar o ecrã de criação da congregação.
          if (ws) setUser(JSON.parse(raw));
          else localStorage.removeItem(DEMO_KEY);
        }
      }
      if (active) setLoading(false);
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(traduzErro(error.message));
      return;
    }
    await new Promise((r) => setTimeout(r, 400));
    if (!email.includes("@")) throw new Error("Introduz um email válido.");
    if (password.length < 4) throw new Error("A palavra-passe é demasiado curta.");
    persistSession({
      email,
      name: email.split("@")[0].replace(/[._-]/g, " "),
      role: roleFromEmail(email),
    });
  }, [persistSession]);

  const signInWithCodes = useCallback(
    async (joinCode: string, personalCode: string) => {
      await new Promise((r) => setTimeout(r, 400));
      const ws = getWorkspace();
      if (!ws) {
        throw new Error(
          "Ainda não existe nenhuma congregação. Pede ao administrador para criar o workspace.",
        );
      }
      const join = joinCode.trim().toUpperCase();
      const personal = personalCode.trim().toUpperCase();
      if (join !== ws.joinCode.toUpperCase()) {
        throw new Error("Código da congregação inválido.");
      }
      if (personal === ws.adminCode.toUpperCase()) {
        persistSession({
          name: ws.adminName,
          role: "admin",
          personalCode: ws.adminCode,
          congregation: ws.name,
        });
        return;
      }
      const publishers = await adminService.getPublishers();
      const match = publishers.find(
        (p) => p.personalCode.toUpperCase() === personal,
      );
      if (!match) {
        throw new Error("Código pessoal inválido. Confirma com o administrador.");
      }
      persistSession({
        name: match.name,
        role: "publicador",
        personalCode: match.personalCode,
        email: match.email,
        congregation: ws.name,
      });
    },
    [persistSession],
  );

  const createWorkspace = useCallback(
    async (input: CreateWorkspaceInput) => {
      const ws = persistWorkspace(input);
      setWorkspace(ws);
      persistSession({
        name: ws.adminName,
        role: "admin",
        personalCode: ws.adminCode,
        congregation: ws.name,
      });
      return ws;
    },
    [persistSession],
  );

  const updateWorkspaceSchedule = useCallback(async (input: UpdateWorkspaceScheduleInput) => {
    const ws = persistScheduleUpdate(input);
    setWorkspace(ws);
    return ws;
  }, []);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    persistSession(null);
  }, [persistSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      demoMode: !isSupabaseConfigured,
      isAdmin: user?.role === "admin" || user?.role === "elder",
      workspace,
      hasWorkspace: !!workspace,
      signIn,
      signInWithCodes,
      createWorkspace,
      updateWorkspaceSchedule,
      signOut,
    }),
    [user, loading, workspace, signIn, signInWithCodes, createWorkspace, updateWorkspaceSchedule, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function traduzErro(msg: string): string {
  if (/invalid login credentials/i.test(msg)) return "Email ou palavra-passe incorretos.";
  if (/email not confirmed/i.test(msg)) return "Confirma o teu email antes de entrar.";
  return msg;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
