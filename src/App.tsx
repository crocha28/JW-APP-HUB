import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { AppLayout } from "./components/AppLayout";
import { Spinner } from "./components/ui";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Assignments from "./pages/Assignments";
import FieldService from "./pages/FieldService";
import Events from "./pages/Events";
import More from "./pages/More";
import Schedules from "./pages/Schedules";
import Duties from "./pages/Duties";
import Board from "./pages/Board";
import Territories from "./pages/Territories";
import Literature from "./pages/Literature";
import AwayPeriods from "./pages/AwayPeriods";
import History from "./pages/History";
import Groups from "./pages/Groups";
import ReportForm from "./pages/ReportForm";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

import { AdminLayout } from "./admin/AdminLayout";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminPublishers from "./admin/pages/AdminPublishers";
import AdminMeetings from "./admin/pages/AdminMeetings";
import AdminAssignments from "./admin/pages/AdminAssignments";
import AdminFieldService from "./admin/pages/AdminFieldService";
import AdminDuties from "./admin/pages/AdminDuties";
import AdminEvents from "./admin/pages/AdminEvents";
import AdminTerritories from "./admin/pages/AdminTerritories";
import AdminGroups from "./admin/pages/AdminGroups";
import AdminWitnessing from "./admin/pages/AdminWitnessing";
import AdminReports from "./admin/pages/AdminReports";
import AdminAway from "./admin/pages/AdminAway";
import AdminLiterature from "./admin/pages/AdminLiterature";
import AdminDocuments from "./admin/pages/AdminDocuments";
import AdminDiscourses from "./admin/pages/AdminDiscourses";
import AdminAnnouncements from "./admin/pages/AdminAnnouncements";
import AdminAudit from "./admin/pages/AdminAudit";
import AdminDelegates from "./admin/pages/AdminDelegates";
import AdminSettings from "./admin/pages/AdminSettings";

function FullPageSpinner({ label }: { label: string }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-bg">
      <Spinner label={label} />
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner label="A preparar a aplicação…" />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner label="A preparar o painel…" />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** Administradores e anciãos vão para o painel; publicadores veem a app pessoal. */
function RoleIndex() {
  const { isAdmin } = useAuth();
  if (isAdmin) return <Navigate to="/admin" replace />;
  return <Dashboard />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Painel de administração (admin / ancião) */}
      <Route
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/publicadores" element={<AdminPublishers />} />
        <Route path="/admin/reunioes" element={<AdminMeetings />} />
        <Route path="/admin/designacoes" element={<AdminAssignments />} />
        <Route path="/admin/saidas" element={<AdminFieldService />} />
        <Route path="/admin/tarefas" element={<AdminDuties />} />
        <Route path="/admin/eventos" element={<AdminEvents />} />
        <Route path="/admin/territorios" element={<AdminTerritories />} />
        <Route path="/admin/grupos" element={<AdminGroups />} />
        <Route path="/admin/testemunho" element={<AdminWitnessing />} />
        <Route path="/admin/relatorios" element={<AdminReports />} />
        <Route path="/admin/ausencias" element={<AdminAway />} />
        <Route path="/admin/publicacoes" element={<AdminLiterature />} />
        <Route path="/admin/documentos" element={<AdminDocuments />} />
        <Route path="/admin/discursos" element={<AdminDiscourses />} />
        <Route path="/admin/anuncios" element={<AdminAnnouncements />} />
        <Route path="/admin/auditoria" element={<AdminAudit />} />
        <Route path="/admin/delegacoes" element={<AdminDelegates />} />
        <Route path="/admin/definicoes" element={<AdminSettings />} />
      </Route>

      {/* App do publicador */}
      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/" element={<RoleIndex />} />
        <Route path="/designacoes" element={<Assignments />} />
        <Route path="/servico" element={<FieldService />} />
        <Route path="/servico/relatorio" element={<ReportForm />} />
        <Route path="/servico/historico" element={<History />} />
        <Route path="/servico/grupos" element={<Groups />} />
        <Route path="/eventos" element={<Events />} />
        <Route path="/mais" element={<More />} />
        <Route path="/agenda" element={<Schedules />} />
        <Route path="/deveres" element={<Duties />} />
        <Route path="/quadro" element={<Board />} />
        <Route path="/territorios" element={<Territories />} />
        <Route path="/literatura" element={<Literature />} />
        <Route path="/ausencias" element={<AwayPeriods />} />
        <Route path="/definicoes" element={<Settings />} />
        <Route path="/perfil" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
