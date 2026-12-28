import AcademicProvider from "@/components/layout/AcademicProvider";
import type { ReactNode } from "react";
import { requirePortal } from "@/lib/portal-session";
import {gestionActual} from "@/lib/demo-enlace";
import {menusPermitidos} from "@/config/menus";
import PortalShell from "./PortalShell";

export default async function ProtectedStudentPortal({children}:{children:ReactNode}) {
  const session=await requirePortal("student");
  const menus=menusPermitidos(gestionActual()?.menus,"student",session.username);
  return <AcademicProvider><PortalShell iniciales={menus}>{children}</PortalShell></AcademicProvider>;
}
