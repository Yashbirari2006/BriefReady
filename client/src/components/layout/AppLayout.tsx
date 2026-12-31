
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const activePage =
  location.pathname === "/"
    ? "Workspace"
    : location.pathname === "/briefs"
    ? "All Briefs"
    : location.pathname === "/clarifications" ||
      location.pathname === "/updated-requirements"
    ? "Clarifications"
    : location.pathname === "/settings"
    ? "Settings"
    : "";

  const handleNavigate = (page: string) => {
    const routes: Record<string, string> = {
      Workspace: "/",
      "All Briefs": "/briefs",
      Clarifications: "/clarifications",
      Settings: "/settings",
      "New Request": "/new-request",
    };

    navigate(routes[page] || "/");
  };

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      <main className="min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
