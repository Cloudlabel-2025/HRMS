import Link from "next/link";
import CreateAppForm from "@/components/developer/CreateAppForm";
import { connectDB } from "@/lib/db";
import { ensureDefaultModules } from "@/lib/defaultModules";
import Module from "@/models/Module";

export const dynamic = "force-dynamic";

export default async function CreateDeveloperAppPage() {
  await connectDB();
  await ensureDefaultModules();

  const modules = await Module.find({ status: "active" })
    .sort({ isCore: -1, name: 1 })
    .lean();

  const moduleData = modules.map((moduleItem) => ({
    key: moduleItem.key,
    name: moduleItem.name,
    description: moduleItem.description,
    isCore: moduleItem.isCore
  }));

  return (
    <>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h1 className="h3 mb-1">Create HRM App</h1>
          <p className="text-secondary mb-0">
            Create a company workspace and its first company admin.
          </p>
        </div>
        <Link className="btn btn-outline-secondary" href="/developer/apps">
          Back
        </Link>
      </div>

      <CreateAppForm modules={moduleData} />
    </>
  );
}
