import { FiShield } from "react-icons/fi";
import LoginForm from "@/components/LoginForm";
import LoginGuard from "@/components/LoginGuard";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <LoginGuard />
      <section className="auth-shell">
        <div className="auth-card">
          <div className="auth-topbar">
            <div className="brand-lockup">
              <span className="brand-mark">HR</span>
              <span>HRM Studio</span>
            </div>
            <span className="secure-badge">
              <FiShield aria-hidden="true" />
              Secure
            </span>
          </div>

          <div className="auth-card-header">
            <p className="eyebrow">Owner access</p>
            <h1>Developer login</h1>
            <p>Sign in to manage company workspaces.</p>
          </div>

          <LoginForm submitLabel="Sign in" />

          <div className="auth-note">
            Company admins should use their assigned company login URL.
          </div>
        </div>
      </section>
    </main>
  );
}
