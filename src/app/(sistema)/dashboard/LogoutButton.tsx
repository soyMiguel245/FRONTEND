"use client";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/auth-client";
export default function LogoutButton() {
  const router = useRouter();
  return <button type="button" style={{ background: "#006e62", color: "white", border: "none", borderRadius: 8, padding: 14, cursor: "pointer" }} onClick={async () => { await authApi({ action: "logout" }); router.replace("/login"); router.refresh(); }}>Cerrar sesión</button>;
}
