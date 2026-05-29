import { FiGrid, FiBox, FiLayers, FiUsers } from "react-icons/fi";
import AuthGuard from "@/components/AuthGuard";
import LogoutButton from "@/components/LogoutButton";
import SidebarLink from "@/components/SidebarLink";

export const dynamic = "force-dynamic";

export default function DeveloperLayout({ children }) {
  return (
    <div className="app-shell">
      <AuthGuard />
      <aside className="sidebar">
        <div className="sidebar-brand">Developer Console</div>
        <nav>
          <SidebarLink href="/developer/dashboard" icon={<FiGrid />}>Dashboard</SidebarLink>
          <SidebarLink href="/developer/apps" icon={<FiBox />}>HRM Apps</SidebarLink>
          <SidebarLink href="/developer/modules" icon={<FiLayers />}>Modules</SidebarLink>
          <SidebarLink href="/developer/users" icon={<FiUsers />}>Users</SidebarLink>
        </nav>
        <div className="sidebar-footer">
          <LogoutButton />
        </div>
      </aside>
      <main className="main-panel">{children}</main>
    </div>
  );
}
