import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

function DashboardLayout() {
  return (
    <div className="min-h-screen app-bg">
      {" "}
      <Sidebar />
      <div className="ml-64 flex min-w-0 flex-1 flex-col">
        <Topbar />

        <main className="flex-1 overflow-y-auto p-8 app-bg">
          {" "}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
