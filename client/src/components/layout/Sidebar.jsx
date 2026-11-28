import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  Activity,
  Settings,
  UsersRound,
  Workflow,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Leads", path: "/leads", icon: Users },
  { name: "Projects", path: "/projects", icon: Building2 },
  { name: "Follow-ups", path: "/follow-ups", icon: CalendarDays },
  { name: "Activities", path: "/activities", icon: Activity },
  { name: "Agents", path: "/team", icon: UsersRound },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  }

  const initials =
    user?.name
      ?.split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 shrink-0 flex-col theme-sidebar border-r theme-border px-4 py-6">
      {/* Logo */}
      <div className="mb-10 flex items-center gap-2 px-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white">
          <Workflow size={19} />
        </div>

        <span className="text-xl font-semibold tracking-tight theme-text">
          PropFlow
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400"
                    : "theme-text-secondary theme-hover"
                }`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Settings and User */}
      <div className="border-t theme-border pt-4">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-400"
                : "theme-text-secondary theme-hover"
            }`
          }
        >
          <Settings size={18} strokeWidth={1.8} />
          Settings
        </NavLink>

        {/* User Profile */}
        <div className="mt-5 flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-400">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium theme-text">
              {user?.name || "User"}
            </p>

            <p className="text-xs theme-text-muted capitalize">
              {user?.role || "Member"}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors theme-text-secondary theme-hover hover:text-red-600 dark:hover:text-red-400"
        >
          <LogOut size={18} strokeWidth={1.8} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
