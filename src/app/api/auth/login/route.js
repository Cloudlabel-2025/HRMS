import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { AUTH_COOKIE, getRedirectPath, signAuthToken } from "@/lib/auth";
import { ensureTenantSlug } from "@/lib/slugs";
import Tenant from "@/models/Tenant";
import User from "@/models/User";

export async function POST(request) {
  try {
    const { email, password, tenantSlug } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || user.status !== "active") {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const tenant = user.tenantId ? await Tenant.findById(user.tenantId).lean() : null;

    if (tenant) {
      await ensureTenantSlug(Tenant, tenant);
    }

    if (tenantSlug) {
      if (user.role !== "company_admin" || !tenant || tenant.slug !== tenantSlug) {
        return NextResponse.json(
          { message: "Invalid email or password for this workspace." },
          { status: 401 }
        );
      }
    } else if (user.role === "company_admin") {
      return NextResponse.json(
        { message: "Please use your company login URL." },
        { status: 403 }
      );
    }

    const token = signAuthToken(user, tenant);
    const redirectTo = getRedirectPath(user.role, tenant?.slug);
    const response = NextResponse.json({
      message: "Login successful.",
      redirectTo,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        tenantId: user.tenantId ? user.tenantId.toString() : null,
        tenantSlug: tenant?.slug || null
      }
    });

    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
