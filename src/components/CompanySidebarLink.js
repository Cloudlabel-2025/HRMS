"use client";

import SidebarLink from "@/components/SidebarLink";
import { usePathname } from "next/navigation";

function getCompanyBase(pathname) {
  const [, root, slug] = pathname.split("/");

  if (root === "company" && slug && !["dashboard", "modules", "settings"].includes(slug)) {
    return `/company/${slug}`;
  }

  return "/company";
}

export default function CompanySidebarLink({ section, icon, children }) {
  const pathname = usePathname();
  const href = `${getCompanyBase(pathname)}/${section}`;

  return <SidebarLink href={href} icon={icon}>{children}</SidebarLink>;
}
