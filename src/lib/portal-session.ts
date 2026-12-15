import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { roles, type ActiveRole } from "@/config/roles";
import { sessionUser } from "./demo-auth";

export async function requirePortal(role:ActiveRole) {
  await connection();
  const session=sessionUser((await cookies()).get("micampus_session")?.value);
  if (!session) redirect("/login");
  if (session.role!==role) redirect(roles[session.role].home);
  return session;
}
