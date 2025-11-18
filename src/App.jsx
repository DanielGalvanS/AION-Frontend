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
import JiraIntegration from "./pages/integrations/JiraIntegration";
import GitHubIntegration from "./pages/integrations/GitHubIntegration";
import ComponentsDemo from "./pages/demo/ComponentsDemo";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Unauthorized from "@/pages/Unauthorized";
import AccountDisabled from "@/pages/AccountDisabled";
import PrivateRoute from "@/components/auth/PrivateRoute";
import { AuthProvider } from "@/lib/AuthProvider";
import { EmailProvider } from "./lib/email-context";
import { NotificationsProvider } from "./lib/notifications-context";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationsProvider>
          <EmailProvider>
            <Routes>
            {/* Rutas públicas de auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/account-disabled" element={<AccountDisabled />} />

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
                <Route path="/integrations/jira" element={<JiraIntegration />} />
                <Route path="/integrations/github" element={<GitHubIntegration />} />

                {/* Demo de componentes - accesible para todos los usuarios autenticados */}
                <Route path="/demo" element={<ComponentsDemo />} />
              </Route>
            </Route>
          </Routes>
          </EmailProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
