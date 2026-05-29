"use client";

import { useEffect } from "react";

export default function LoginGuard() {
  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    function handlePageShow(event) {
      if (!event.persisted) return;
      fetch("/api/auth/me", { cache: "no-store" })
        .then((res) => {
          if (!res.ok) return;
          return res.json().then((data) => {
            if (data.user?.role === "developer") {
              window.location.replace("/developer/dashboard");
            } else if (data.user?.role === "company_admin") {
              const slug = data.user?.tenantSlug;
              window.location.replace(slug ? `/company/${slug}/dashboard` : "/login");
            }
          });
        })
        .catch(() => {});
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  return null;
}
