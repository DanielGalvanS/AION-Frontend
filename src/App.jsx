import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/home/Home";
import LogsActivity from "./pages/logs-activity/LogsActivity";
import LogDetail from "./pages/logs-activity/LogDetail";
import Notifications from "./pages/notifications/Notifications";
import Team from "./pages/teams/Teams";
import Config from "./pages/config/Config";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import Unauthorized from "@/pages/Unauthorized";
import PrivateRoute from "@/components/auth/PrivateRoute";
import { AuthProvider } from "@/lib/AuthProvider";
import { EmailProvider } from "./lib/email-context";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <EmailProvider>
          <Routes>
            {/* Rutas públicas de auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Rutas privadas con permisos específicos */}
            <Route element={<PrivateRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/logs-activity" element={<LogsActivity />} />
                <Route path="/logs-activity/:id" element={<LogDetail />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/team" element={<Team />} />
                <Route path="/config" element={<Config />} />
              </Route>
            </Route>
          </Routes>
        </EmailProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
