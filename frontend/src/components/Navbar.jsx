import { LayoutDashboard, LogOut, PanelsTopLeft, KanbanSquare } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RoleBadge from "./RoleBadge";

const navLinkClasses = ({ isActive }) =>
  `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
    isActive ? "bg-brand-600 text-white" : "text-ink hover:bg-brand-50"
  }`;

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-xl font-bold text-ink">FlowBoard</p>
          <p className="text-sm text-slate-600">Task execution for teams</p>
        </div>
        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/dashboard" className={navLinkClasses}>
            <LayoutDashboard size={16} />
            Dashboard
          </NavLink>
          <NavLink to="/projects" className={navLinkClasses}>
            <PanelsTopLeft size={16} />
            Projects
          </NavLink>
          <NavLink to="/tasks" className={navLinkClasses}>
            <KanbanSquare size={16} />
            Tasks
          </NavLink>
        </nav>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-ink">{user?.name}</p>
            <div className="mt-1">
              <RoleBadge role={user?.role} />
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
          >
            <span className="flex items-center gap-2">
              <LogOut size={16} />
              Logout
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
