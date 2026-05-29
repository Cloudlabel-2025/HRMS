import { FiUsers } from "react-icons/fi";
import { connectDB } from "@/lib/db";
import Tenant from "@/models/Tenant";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export default async function DeveloperUsersPage() {
  await connectDB();

  const users = await User.find({}).select("-password").sort({ createdAt: -1 }).lean();
  const tenants = await Tenant.find({}).select("companyName appName").lean();
  const tenantMap = new Map(
    tenants.map((tenant) => [tenant._id.toString(), tenant])
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Developer and company admin accounts on the platform.</p>
        </div>
      </div>

      <section className="panel">
        {users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FiUsers /></div>
            <h2>No users found</h2>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>App / Company</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id.toString()}>
                    <td><strong>{user.name}</strong></td>
                    <td style={{ color: "var(--text-muted)" }}>{user.email}</td>
                    <td><span className="mini-badge">{user.role}</span></td>
                    <td>
                      {user.tenantId ? (() => {
                        const tenant = tenantMap.get(user.tenantId.toString());
                        return tenant ? (
                          <div>
                            <div style={{ fontWeight: 600 }}>{tenant.appName}</div>
                            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{tenant.companyName}</div>
                          </div>
                        ) : "Unknown";
                      })() : "Platform owner"}
                    </td>
                    <td><span className={`status-badge ${user.status}`}>{user.status}</span></td>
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
