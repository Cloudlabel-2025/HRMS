import Link from "next/link";
import { connectDB } from "@/lib/db";
import { ensureDefaultModules } from "@/lib/defaultModules";
import { ensureTenantSlug } from "@/lib/slugs";
import Module from "@/models/Module";
import Tenant from "@/models/Tenant";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function DeveloperDashboardPage() {
  await connectDB();
  await ensureDefaultModules();

  const [totalApps, activeApps, activeModules, companyAdmins, recentApps] =
    await Promise.all([
      Tenant.countDocuments({}),
      Tenant.countDocuments({ status: "active" }),
      Module.countDocuments({ status: "active" }),
      User.countDocuments({ role: "company_admin" }),
      Tenant.find({}).sort({ createdAt: -1 }).limit(5).lean()
    ]);
  await Promise.all(recentApps.map((app) => ensureTenantSlug(Tenant, app)));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Developer Dashboard</h1>
          <p>Build and manage HRM applications from one console.</p>
        </div>
        <Link className="btn btn-primary" href="/developer/apps/create">
          + Create HRM App
        </Link>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">HRM Apps</div>
            <div className="stat-value">{totalApps}</div>
            <div className="stat-sub">{activeApps} active</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">Active Modules</div>
            <div className="stat-value">{activeModules}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="stat-card">
            <div className="stat-label">Company Admins</div>
            <div className="stat-value">{companyAdmins}</div>
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="panel-header">
          <h2>Recent HRM Apps</h2>
          <Link className="btn btn-sm btn-outline-primary" href="/developer/apps">
            View all
          </Link>
        </div>

        {recentApps.length === 0 ? (
          <div className="empty-state">
            <p>No HRM apps yet. Create your first company workspace.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>App</th>
                  <th>Company</th>
                  <th>Login URL</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentApps.map((app) => (
                  <tr key={app._id.toString()}>
                    <td><strong>{app.appName}</strong></td>
                    <td>{app.companyName}</td>
                    <td>
                      <Link href={`/company/${app.slug}/login`} style={{ color: "var(--primary)", fontSize: 13 }} target="_blank" rel="noopener noreferrer">
                        /company/{app.slug}/login
                      </Link>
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
