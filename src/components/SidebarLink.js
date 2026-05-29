"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SidebarLink({ href, icon, children }) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link className={`sidebar-link${isActive ? " active" : ""}`} href={href}>
      {icon}
      {children}
    </Link>
  );
}
