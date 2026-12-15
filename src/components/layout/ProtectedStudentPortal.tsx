import AcademicProvider from "@/components/layout/AcademicProvider";
import type { ReactNode } from "react";
import { requirePortal } from "@/lib/portal-session";
import PortalShell from "./PortalShell";

export default async function ProtectedStudentPortal({children}:{children:ReactNode}) {
  await requirePortal("student");
  return <AcademicProvider><PortalShell>{children}</PortalShell></AcademicProvider>;
}
