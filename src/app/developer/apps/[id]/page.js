import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteCompanyButton from "@/components/developer/DeleteCompanyButton";
import { connectDB } from "@/lib/db";
import { ensureTenantSlug } from "@/lib/slugs";
import Module from "@/models/Module";
import Tenant from "@/models/Tenant";
import TenantModule from "@/models/TenantModule";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function DeveloperAppDetailPage({ params }) {
  await connectDB();

  const { id } = await params;
  const [app, enabledModules, companyAdmins] = await Promise.all([
    Tenant.findById(id).lean(),
    TenantModule.find({ tenantId: id, enabled: true }).lean(),
    User.find({ tenantId: id, role: "company_admin" }).select("-password").lean()
  ]);

  if (!app) notFound();

  await ensureTenantSlug(Tenant, app);

  const moduleKeys = enabledModules.map((item) => item.moduleKey);
  const modules = await Module.find({ key: { $in: moduleKeys } }).lean();

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{app.appName}</h1>
          <p>{app.companyName}</p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Link className="btn btn-outline-secondary" href="/developer/apps">← Back</Link>
          <DeleteCompanyButton appId={app._id.toString()} companyName={app.companyName} />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">Status</div>
            <span className={`status-badge ${app.status}`}>{app.status}</span>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">Enabled Modules</div>
            <div className="stat-value">{modules.length}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">Company Admins</div>
            <div className="stat-value">{companyAdmins.length}</div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <section className="panel h-100">
            <div className="panel-header"><h2>Company Details</h2></div>
            <dl className="detail-list">
              <div>
                <dt>Login URL</dt>
                <dd>
                  <Link href={`/company/${app.slug}/login`} style={{ color: "var(--primary)" }} target="_blank">
                    /company/{app.slug}/login
                  </Link>
                </dd>
              </div>
              <div><dt>Workspace</dt><dd>/company/{app.slug}/dashboard</dd></div>
              <div><dt>Email</dt><dd>{app.companyEmail}</dd></div>
              <div><dt>Phone</dt><dd>{app.phone || "—"}</dd></div>
              <div><dt>Industry</dt><dd>{app.industry || "—"}</dd></div>
              <div>
                <dt>Primary color</dt>
                <dd>
                  <span className="color-swatch" style={{ backgroundColor: app.primaryColor }} />
                  {app.primaryColor}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="col-lg-6">
          <section className="panel h-100">
            <div className="panel-header"><h2>Company Admins</h2></div>
            {companyAdmins.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No company admins found.</p>
            ) : (
              <div className="stack-list">
                {companyAdmins.map((admin) => (
                  <div className="stack-item" key={admin._id.toString()}>
                    <div>
                      <strong>{admin.name}</strong>
                      <span>{admin.email}</span>
                    </div>
                    <span className={`status-badge ${admin.status}`}>{admin.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header"><h2>Enabled Modules</h2></div>
        {modules.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>No modules enabled.</p>
        ) : (
          <div className="module-grid">
            {modules.map((moduleItem) => (
              <div className="module-card" key={moduleItem.key}>
                <strong>{moduleItem.name}</strong>
                <small>{moduleItem.description}</small>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
