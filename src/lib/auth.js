import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const AUTH_COOKIE = "hrm_auth_token";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("Please define JWT_SECRET in .env.local");
  }

  return secret;
}

export function signAuthToken(user, tenant = null) {
  return jwt.sign(
    {
      userId: user._id.toString(),
      role: user.role,
      tenantId: user.tenantId ? user.tenantId.toString() : null,
      tenantSlug: tenant?.slug || null,
      email: user.email
    },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

export function verifyAuthToken(token) {
  return jwt.verify(token, getJwtSecret());
}

export async function getAuthPayload() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;

  if (!token) {
    return null;
  }

  try {
    return verifyAuthToken(token);
  } catch {
    return null;
  }
}

export function getRedirectPath(role, tenantSlug = null) {
  if (role === "developer") {
    return "/developer/dashboard";
  }

  if (role === "company_admin") {
    return tenantSlug ? `/company/${tenantSlug}/dashboard` : "/company/dashboard";
  }

  return "/login";
}
