import { connectDB } from "@/lib/db";
import { ensureDefaultModules } from "@/lib/defaultModules";
import Module from "@/models/Module";

export const dynamic = "force-dynamic";

export default async function DeveloperModulesPage() {
  await connectDB();
  await ensureDefaultModules();

  const modules = await Module.find({}).sort({ isCore: -1, name: 1 }).lean();

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Modules</h1>
          <p>Default HRM modules available for company workspaces.</p>
        </div>
      </div>

      <div className="module-grid">
        {modules.map((moduleItem) => (
          <div className="module-card" key={moduleItem.key}>
            <div className="d-flex align-items-center justify-content-between gap-2">
              <strong>{moduleItem.name}</strong>
              <div className="d-flex gap-2">
                {moduleItem.isCore ? <span className="mini-badge">Core</span> : null}
                <span className={`status-badge ${moduleItem.status}`}>{moduleItem.status}</span>
              </div>
            </div>
            <small>{moduleItem.description}</small>
          </div>
        ))}
      </div>
    </>
  );
}
