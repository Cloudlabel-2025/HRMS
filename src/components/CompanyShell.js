import { FiGrid, FiLayers, FiSettings } from "react-icons/fi";
import AuthGuard from "@/components/AuthGuard";
import CompanySidebarLink from "@/components/CompanySidebarLink";
import LogoutButton from "@/components/LogoutButton";

export default function CompanyShell({ children }) {
  return (
    <div className="app-shell">
      <AuthGuard />
      <aside className="sidebar">
        <div className="sidebar-brand">Company HRM</div>
        <nav>
          <CompanySidebarLink section="dashboard" icon={<FiGrid />}>Dashboard</CompanySidebarLink>
          <CompanySidebarLink section="modules" icon={<FiLayers />}>Modules</CompanySidebarLink>
          <CompanySidebarLink section="settings" icon={<FiSettings />}>Settings</CompanySidebarLink>
        </nav>
        <div className="sidebar-footer">
          <LogoutButton />
        </div>
      </aside>
      <main className="main-panel">{children}</main>
    </div>
  );
}
