import Link from "next/link";
import { FiBox } from "react-icons/fi";
import { connectDB } from "@/lib/db";
import { ensureTenantSlug } from "@/lib/slugs";
import Tenant from "@/models/Tenant";
import TenantModule from "@/models/TenantModule";

export const dynamic = "force-dynamic";

export default async function DeveloperAppsPage() {
  await connectDB();

  const apps = await Tenant.find({}).sort({ createdAt: -1 }).lean();
  await Promise.all(apps.map((app) => ensureTenantSlug(Tenant, app)));
  const appIds = apps.map((app) => app._id);
  const moduleCounts = await TenantModule.aggregate([
    { $match: { tenantId: { $in: appIds }, enabled: true } },
    { $group: { _id: "$tenantId", count: { $sum: 1 } } }
  ]);
  const countByTenant = new Map(
    moduleCounts.map((item) => [item._id.toString(), item.count])
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>HRM Apps</h1>
          <p>Company workspaces created from your HRM CMS.</p>
        </div>
        <Link className="btn btn-primary" href="/developer/apps/create">
          + Create HRM App
        </Link>
      </div>

      <section className="panel">
        {apps.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiBox /></div>
            <h2>No HRM apps yet</h2>
            <p>Create your first company workspace to begin.</p>
            <Link className="btn btn-primary" href="/developer/apps/create">
              Create HRM App
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>App</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Login URL</th>
                  <th>Modules</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {apps.map((app) => (
                  <tr key={app._id.toString()}>
                    <td><strong>{app.appName}</strong></td>
                    <td>{app.companyName}</td>
                    <td style={{ color: "var(--text-muted)" }}>{app.companyEmail}</td>
                    <td>
                      <Link href={`/company/${app.slug}/login`} style={{ color: "var(--primary)", fontSize: 13 }} target="_blank" rel="noopener noreferrer">
                        /company/{app.slug}/login
                      </Link>
                    </td>
                    <td>
                      <span className="mini-badge">{countByTenant.get(app._id.toString()) || 0} modules</span>
                    </td>
                    <td><span className={`status-badge ${app.status}`}>{app.status}</span></td>
                    <td className="text-end">
                      <Link className="btn btn-sm btn-outline-secondary" href={`/developer/apps/${app._id.toString()}`}>
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
