import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/demo-auth";
import PortalShell from "./PortalShell";
import type { ReactNode } from "react";

/** Mantiene el mismo control de sesión DEMO ya usado en el portal anterior. */
export default async function ProtectedStudentPortal({children}:{children:ReactNode}) {
  const token=(await cookies()).get("micampus_session")?.value;
  if(!isLoggedIn(token))redirect("/login");
  return <PortalShell>{children}</PortalShell>;
}
