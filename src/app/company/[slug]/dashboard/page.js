import { getCompanyTenantBySlug } from "@/lib/companyTenant";
import Module from "@/models/Module";
import TenantModule from "@/models/TenantModule";

export const dynamic = "force-dynamic";

export default async function CompanyDashboardPage({ params }) {
  const { slug } = await params;
  const { tenant } = await getCompanyTenantBySlug(slug);

  const tenantModules = await TenantModule.find({
    tenantId: tenant._id,
    enabled: true
  }).lean();
  const moduleKeys = tenantModules.map((item) => item.moduleKey);
  const modules = await Module.find({ key: { $in: moduleKeys } }).lean();

  return (
    <>
      <div className="page-header">
        <div>
          <h1>{tenant.appName}</h1>
          <p>{tenant.companyName}</p>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">Workspace Status</div>
            <span className={`status-badge ${tenant.status}`}>{tenant.status}</span>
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
            <div className="stat-label">Company Email</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 8 }}>{tenant.companyEmail}</div>
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header"><h2>Enabled Modules</h2></div>
        {modules.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
            No modules are enabled for this workspace yet.
          </p>
        ) : (
          <div className="module-grid">
            {modules.map((moduleItem) => (
              <div className="module-card" key={moduleItem.key}>
                <strong>{moduleItem.name}</strong>
                <small>{moduleItem.description}</small>
                <span className="mini-badge">Coming soon</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
