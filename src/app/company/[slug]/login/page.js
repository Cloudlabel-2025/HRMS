import { notFound } from "next/navigation";
import { FiShield } from "react-icons/fi";
import LoginForm from "@/components/LoginForm";
import LoginGuard from "@/components/LoginGuard";
import { connectDB } from "@/lib/db";
import { ensureTenantSlug } from "@/lib/slugs";
import Tenant from "@/models/Tenant";

export const dynamic = "force-dynamic";

export default async function CompanyLoginPage({ params }) {
  const { slug } = await params;

  await connectDB();

  const tenant = await Tenant.findOne({ slug }).lean();

  if (!tenant) {
    notFound();
  }

  await ensureTenantSlug(Tenant, tenant);

  const primaryColor = tenant.primaryColor || "#2563EB";

  return (
    <main className="auth-page company-auth-page" style={{ "--primary": primaryColor }}>
      <LoginGuard />
      <section className="auth-shell">
        <div className="auth-card">
          <div className="auth-topbar">
            <div className="brand-lockup">
              <span className="brand-mark">
                {tenant.companyName.slice(0, 2).toUpperCase()}
              </span>
              <span>{tenant.appName}</span>
            </div>
            <span className="secure-badge">
              <FiShield aria-hidden="true" />
              Secure
            </span>
          </div>

          <div className="auth-card-header">
            <p className="eyebrow">{tenant.companyName}</p>
            <h1>Company login</h1>
            <p>Sign in to your dedicated HRM workspace.</p>
          </div>

          <LoginForm
            tenantSlug={tenant.slug}
            emailPlaceholder={tenant.companyEmail}
            submitLabel="Enter workspace"
          />

          <div className="auth-note">
            This login page is dedicated to {tenant.companyName}.
          </div>
        </div>
      </section>
    </main>
  );
}
