import { redirectToCompanyDashboard } from "@/lib/companyTenant";

export const dynamic = "force-dynamic";

export default async function LegacyCompanyModulesPage() {
  await redirectToCompanyDashboard();
}
