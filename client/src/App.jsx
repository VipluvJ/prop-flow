import { Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Leads from "./pages/Leads";
import Login from "./pages/auth/Login";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { ProjectsProvider } from "./context/ProjectsContext";
import { LeadsProvider } from "./context/LeadsContext";
import Projects from "./pages/Project";
import FollowUps from "./pages/FollowUps";
import Agents from "./pages/Agents";
import Register from "./pages/auth/Register";

function PlaceholderPage({ title }) {
  return (
    <div>
      <h1 className="text-2xl font-semibold text-zinc-900">{title}</h1>
      <p className="mt-2 text-sm text-zinc-500">This section is coming soon.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/register" element={<Register />} />
      {/* Public routes */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />

          <Route
            path="/projects"
            element={
              <ProjectsProvider>
                <Projects />
              </ProjectsProvider>
            }
          />

          <Route
            path="/leads"
            element={
              <ProjectsProvider>
                <LeadsProvider>
                  <Leads />
                </LeadsProvider>
              </ProjectsProvider>
            }
          />

          <Route path="follow-ups" element={<FollowUps />} />

          <Route
            path="activities"
            element={<PlaceholderPage title="Activities" />}
          />

          <Route path="team" element={<Agents />} />
          <Route
            path="settings"
            element={<PlaceholderPage title="Settings" />}
          />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
