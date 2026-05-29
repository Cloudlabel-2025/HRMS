import { redirect } from "next/navigation";
import { getAuthPayload } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ensureTenantSlug } from "@/lib/slugs";
import Tenant from "@/models/Tenant";

export async function getCompanyTenantBySlug(slug) {
  const payload = await getAuthPayload();

  if (!payload?.tenantId) {
    redirect("/login");
  }

  await connectDB();

  const tenant = await Tenant.findById(payload.tenantId).lean();

  if (!tenant) {
    redirect("/login");
  }

  await ensureTenantSlug(Tenant, tenant);

  if (tenant.slug !== slug) {
    redirect(`/company/${tenant.slug}/dashboard`);
  }

  return { payload, tenant };
}

export async function redirectToCompanyDashboard() {
  const payload = await getAuthPayload();

  if (!payload?.tenantId) {
    redirect("/login");
  }

  await connectDB();

  const tenant = await Tenant.findById(payload.tenantId).select("appName slug").lean();

  if (!tenant) {
    redirect("/login");
  }

  await ensureTenantSlug(Tenant, tenant);

  redirect(`/company/${tenant.slug}/dashboard`);
}
