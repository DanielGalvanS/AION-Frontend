import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/home/Home";
import LogsActivity from "./pages/logs-activity/LogsActivity";
import LogDetail from "./pages/logs-activity/LogDetail";
import Notifications from "./pages/notifications/Notifications";
import Team from "./pages/teams/Teams";
import Config from "./pages/config/Config";

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/logs-activity" element={<LogsActivity />} />
          <Route path="/logs-activity/:id" element={<LogDetail />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/team" element={<Team />} />
          <Route path="/config" element={<Config />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
