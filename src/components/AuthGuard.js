"use client";

import { useEffect } from "react";

export default function AuthGuard() {
  useEffect(() => {
    function handlePageShow(event) {
      if (!event.persisted) return;
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => { if (!res.ok) window.location.replace("/login"); })
        .catch(() => { window.location.replace("/login"); });
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return null;
}
