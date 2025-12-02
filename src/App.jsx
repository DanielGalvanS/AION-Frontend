import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/home/Home";
import LogsActivity from "./pages/logs-activity/LogsActivity";
import LogDetail from "./pages/logs-activity/LogDetail";
import MyTasks from "./pages/my-tasks/MyTasks";
import Notifications from "./pages/notifications/Notifications";
import Team from "./pages/teams/Teams";
import TeamDetail from "./pages/teams/TeamDetail";
import Config from "./pages/config/Config";
import Integrations from "./pages/integrations/Integrations";
import JiraSitesManagement from "./pages/integrations/JiraSitesManagement";
import ComponentsDemo from "./pages/demo/ComponentsDemo";
import WorkflowAnalysisPage from "./pages/workflow/WorkflowAnalysis";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Unauthorized from "@/pages/Unauthorized";
import AccountDisabled from "@/pages/AccountDisabled";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import PrivateRoute from "@/components/auth/PrivateRoute";
import { AuthProvider } from "@/lib/AuthProvider";
import { EmailProvider } from "./lib/email-context";
import { NotificationsProvider } from "./lib/notifications-context";
import { JiraSitesProvider } from "@/lib/JiraSitesContext";
import { WorkflowProvider } from "@/lib/WorkflowContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <JiraSitesProvider>
          <WorkflowProvider>
          <NotificationsProvider>
            <EmailProvider>
              <Routes>
            {/* Rutas públicas de auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/account-disabled" element={<AccountDisabled />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />

            {/* Rutas privadas con permisos específicos */}
            <Route element={<PrivateRoute />}>
              <Route element={<MainLayout />}>
                {/* Dashboard - requiere permiso */}
                <Route element={<PrivateRoute permission="dashboard:view" />}>
                  <Route path="/" element={<Home />} />
                </Route>

                {/* Logs - requiere permiso específico */}
                <Route element={<PrivateRoute permission="logs:view" />}>
                  <Route path="/logs-activity" element={<LogsActivity />} />
                  <Route path="/logs-activity/:id" element={<LogDetail />} />
                </Route>

                {/* My Tasks - accesible para todos los usuarios autenticados */}
                <Route path="/my-tasks" element={<MyTasks />} />

                {/* Notificaciones - requiere permiso */}
                <Route element={<PrivateRoute permission="notifications:view" />}>
                  <Route path="/notifications" element={<Notifications />} />
                </Route>

                {/* Equipos - requiere permiso */}
                <Route element={<PrivateRoute permission="team:view" />}>
                  <Route path="/team" element={<Team />} />
                  <Route path="/team/:id" element={<TeamDetail />} />
                </Route>

                {/* Configuración - requiere permiso */}
                <Route element={<PrivateRoute permission="config:view" />}>
                  <Route path="/config" element={<Config />} />
                </Route>

                {/* Integrations - accesible para todos los usuarios autenticados */}
                <Route path="/integrations" element={<Integrations />} />
                <Route path="/integrations/jira-sites" element={<JiraSitesManagement />} />

                {/* Demo de componentes - accesible para todos los usuarios autenticados */}
                <Route path="/demo" element={<ComponentsDemo />} />

                {/* Workflow Analysis - análisis de flujo de trabajo Jira */}
                <Route path="/workflow" element={<WorkflowAnalysisPage />} />
              </Route>
            </Route>
              </Routes>
            </EmailProvider>
          </NotificationsProvider>
          </WorkflowProvider>
        </JiraSitesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
