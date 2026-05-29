import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireRole } from "@/lib/apiAuth";
import { ensureDefaultModules } from "@/lib/defaultModules";
import Module from "@/models/Module";

export async function GET() {
  const auth = await requireRole("developer");

  if (auth.error) {
    return auth.error;
  }

  await connectDB();
  await ensureDefaultModules();

  const modules = await Module.find({}).sort({ isCore: -1, name: 1 }).lean();

  return NextResponse.json({
    modules: modules.map((moduleItem) => ({
      id: moduleItem._id.toString(),
      key: moduleItem.key,
      name: moduleItem.name,
      description: moduleItem.description,
      isCore: moduleItem.isCore,
      status: moduleItem.status
    }))
  });
}
