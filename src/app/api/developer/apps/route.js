import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireRole } from "@/lib/apiAuth";
import { ensureDefaultModules } from "@/lib/defaultModules";
import { createUniqueTenantSlug } from "@/lib/slugs";
import Module from "@/models/Module";
import Tenant from "@/models/Tenant";
import TenantModule from "@/models/TenantModule";
import User from "@/models/User";

export async function GET() {
  const auth = await requireRole("developer");

  if (auth.error) {
    return auth.error;
  }

  await connectDB();

  const tenants = await Tenant.find({}).sort({ createdAt: -1 }).lean();

  return NextResponse.json({
    apps: tenants.map((tenant) => ({
      id: tenant._id.toString(),
      appName: tenant.appName,
      slug: tenant.slug,
      companyName: tenant.companyName,
      companyEmail: tenant.companyEmail,
      status: tenant.status
    }))
  });
}

export async function POST(request) {
  const auth = await requireRole("developer");

  if (auth.error) {
    return auth.error;
  }

  try {
    const body = await request.json();
    const requiredFields = [
      "appName",
      "companyName",
      "companyEmail",
      "adminName",
      "adminEmail",
      "adminPassword"
    ];
    const missingField = requiredFields.find((field) => !body[field]?.trim());

    if (missingField) {
      return NextResponse.json(
        { message: "Please complete all required fields." },
        { status: 400 }
      );
    }

    await connectDB();
    await ensureDefaultModules();

    const adminEmail = body.adminEmail.toLowerCase().trim();
    const existingUser = await User.findOne({ email: adminEmail });

    if (existingUser) {
      return NextResponse.json(
        { message: "A user with this admin email already exists." },
        { status: 409 }
      );
    }

    const enabledModules = Array.isArray(body.enabledModules)
      ? body.enabledModules
      : [];
    const activeModules = await Module.find({ status: "active" }).select("key").lean();
    const activeModuleKeys = new Set(activeModules.map((moduleItem) => moduleItem.key));
    const selectedModuleKeys = enabledModules.filter((moduleKey) =>
      activeModuleKeys.has(moduleKey)
    );

    const slug = await createUniqueTenantSlug(Tenant, body.appName);

    const tenant = await Tenant.create({
      appName: body.appName.trim(),
      slug,
      companyName: body.companyName.trim(),
      companyEmail: body.companyEmail.toLowerCase().trim(),
      phone: body.phone?.trim() || "",
      industry: body.industry?.trim() || "",
      primaryColor: body.primaryColor || "#2563EB",
      status: body.status || "active",
      createdByDeveloperId: auth.payload.userId
    });

    const password = await bcrypt.hash(body.adminPassword, 12);

    await User.create({
      tenantId: tenant._id,
      name: body.adminName.trim(),
      email: adminEmail,
      password,
      role: "company_admin",
      status: "active"
    });

    if (selectedModuleKeys.length > 0) {
      await TenantModule.insertMany(
        selectedModuleKeys.map((moduleKey) => ({
          tenantId: tenant._id,
          moduleKey,
          enabled: true
        }))
      );
    }

    return NextResponse.json(
      {
        message: "HRM app created successfully.",
        appId: tenant._id.toString(),
        loginUrl: `/company/${tenant.slug}/login`,
        workspaceUrl: `/company/${tenant.slug}/dashboard`
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create app error:", error);
    return NextResponse.json(
      { message: "Unable to create HRM app." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const auth = await requireRole("developer");

  if (auth.error) {
    return auth.error;
  }

  try {
    const { searchParams } = new URL(request.url);
    const appId = searchParams.get("id");

    if (!appId) {
      return NextResponse.json(
        { message: "Company id is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const tenant = await Tenant.findById(appId);

    if (!tenant) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 }
      );
    }

    await Promise.all([
      TenantModule.deleteMany({ tenantId: tenant._id }),
      User.deleteMany({ tenantId: tenant._id }),
      Tenant.deleteOne({ _id: tenant._id })
    ]);

    return NextResponse.json({ message: "Company deleted successfully." });
  } catch (error) {
    console.error("Delete app error:", error);
    return NextResponse.json(
      { message: "Unable to delete company." },
      { status: 500 }
    );
  }
}
