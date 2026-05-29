import { NextResponse } from "next/server";
import { getAuthPayload } from "@/lib/auth";

export async function requireRole(role) {
  const payload = await getAuthPayload();

  if (!payload) {
    return {
      error: NextResponse.json({ message: "Unauthorized." }, { status: 401 })
    };
  }

  if (payload.role !== role) {
    return {
      error: NextResponse.json({ message: "Forbidden." }, { status: 403 })
    };
  }

  return { payload };
}
