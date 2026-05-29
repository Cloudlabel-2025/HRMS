import { getCompanyTenantBySlug } from "@/lib/companyTenant";
import Module from "@/models/Module";
import TenantModule from "@/models/TenantModule";

export const dynamic = "force-dynamic";

export default async function CompanyModulesPage({ params }) {
  const { slug } = await params;
  const { tenant } = await getCompanyTenantBySlug(slug);

  const tenantModules = await TenantModule.find({
    tenantId: tenant._id,
    enabled: true
  }).lean();
  const moduleKeys = tenantModules.map((item) => item.moduleKey);
  const modules = await Module.find({ key: { $in: moduleKeys } })
    .sort({ name: 1 })
    .lean();

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Modules</h1>
          <p>Modules enabled for your company workspace.</p>
        </div>
      </div>

      <div className="module-grid">
        {modules.map((moduleItem) => (
          <div className="module-card" key={moduleItem.key}>
            <strong>{moduleItem.name}</strong>
            <small>{moduleItem.description}</small>
            <span className="mini-badge">Coming soon</span>
          </div>
        ))}
      </div>
    </>
  );
}
