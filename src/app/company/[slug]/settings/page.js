import { getCompanyTenantBySlug } from "@/lib/companyTenant";

export const dynamic = "force-dynamic";

export default async function CompanySettingsPage({ params }) {
  const { slug } = await params;
  const { tenant } = await getCompanyTenantBySlug(slug);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Workspace details assigned by the platform owner.</p>
        </div>
      </div>

      <section className="panel">
        <dl className="detail-list">
          <div><dt>App name</dt><dd>{tenant.appName}</dd></div>
          <div><dt>Company</dt><dd>{tenant.companyName}</dd></div>
          <div><dt>Email</dt><dd>{tenant.companyEmail}</dd></div>
          <div><dt>Phone</dt><dd>{tenant.phone || "—"}</dd></div>
          <div><dt>Industry</dt><dd>{tenant.industry || "—"}</dd></div>
          <div>
            <dt>Primary color</dt>
            <dd>
              <span className="color-swatch" style={{ backgroundColor: tenant.primaryColor }} />
              {tenant.primaryColor}
            </dd>
          </div>
        </dl>
      </section>
    </>
  );
}
