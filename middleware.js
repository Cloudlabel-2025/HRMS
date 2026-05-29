import { NextResponse } from "next/server";

const AUTH_COOKIE = "hrm_auth_token";

function base64UrlToBytes(input) {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function bytesToBase64Url(bytes) {
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function verifyToken(token) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return null;
  }

  const parts = token.split(".");

  if (parts.length !== 3) {
    return null;
  }

  const [header, payload, signature] = parts;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signedBytes = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${header}.${payload}`)
  );
  const expectedSignature = bytesToBase64Url(new Uint8Array(signedBytes));

  if (expectedSignature !== signature) {
    return null;
  }

  const decoded = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload)));
  const now = Math.floor(Date.now() / 1000);

  if (decoded.exp && decoded.exp < now) {
    return null;
  }

  return decoded;
}

function noCacheResponse(response) {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

function redirectTo(url, request) {
  return NextResponse.redirect(new URL(url, request.url));
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const payload = token ? await verifyToken(token) : null;

  if (pathname === "/login" && payload) {
    if (payload.role === "developer") {
      return redirectTo("/developer/dashboard", request);
    }

    if (payload.role === "company_admin") {
      return redirectTo(
        payload.tenantSlug ? `/company/${payload.tenantSlug}/dashboard` : "/company/dashboard",
        request
      );
    }
  }

  if (pathname.startsWith("/developer")) {
    if (!payload) {
      return redirectTo("/login", request);
    }

    if (payload.role !== "developer") {
      return redirectTo("/company/dashboard", request);
    }
  }

  if (pathname.startsWith("/api/developer")) {
    if (!payload) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    if (payload.role !== "developer") {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }
  }

  if (pathname.startsWith("/company")) {
    const [, , companySlug, companySection] = pathname.split("/");
    const isCompanyLogin = Boolean(companySlug) && companySection === "login";

    if (isCompanyLogin) {
      if (!payload) {
        return noCacheResponse(NextResponse.next());
      }

      if (payload.role === "developer") {
        return redirectTo("/developer/dashboard", request);
      }

      return redirectTo(
        payload.tenantSlug ? `/company/${payload.tenantSlug}/dashboard` : "/login",
        request
      );
    }

    if (!payload) {
      return redirectTo("/login", request);
    }

    if (payload.role !== "company_admin") {
      return redirectTo("/developer/dashboard", request);
    }

    if (!payload.tenantSlug) {
      return redirectTo("/login", request);
    }

    if (companySlug && companySlug !== payload.tenantSlug) {
      return redirectTo(`/company/${payload.tenantSlug}/dashboard`, request);
    }
  }

  return noCacheResponse(NextResponse.next());
}

export const config = {
  matcher: ["/login", "/developer/:path*", "/company/:path*", "/api/developer/:path*"]
};
