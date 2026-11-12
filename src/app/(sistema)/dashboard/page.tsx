import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isLoggedIn } from "@/lib/demo-auth";
import LogoutButton from "./LogoutButton";
async function DashboardContent() {
  const token = (await cookies()).get("micampus_session")?.value;
  if (!isLoggedIn(token)) redirect("/login");
  return <main style={{ fontFamily: "Arial, sans-serif", maxWidth: 800, margin: "80px auto", padding: 28 }}><h1>MiCAMPUS — Acceso correcto</h1><p>Inicio de sesión verificado en el prototipo local. El dashboard de matrículas será otro módulo.</p><LogoutButton/></main>;
}
export default function Dashboard() {
  return <Suspense fallback={<p style={{ padding: 24 }}>Verificando acceso…</p>}><DashboardContent/></Suspense>;
}
