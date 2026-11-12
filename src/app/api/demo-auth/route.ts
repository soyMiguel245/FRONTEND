import { NextRequest, NextResponse } from "next/server";
import { captchaRequired, checkChallenge, isLoggedIn, login, logout, newChallenge, resendRecovery, resetPassword, startRecovery, verifyRecovery } from "@/lib/demo-auth";

const response = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function GET() {
  if (process.env.NODE_ENV !== "development") return response({ error: "Ruta exclusiva de demostración local." }, 404);
  return response(newChallenge());
}
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") return response({ error: "Ruta exclusiva de demostración local." }, 404);
  let data: Record<string, unknown>;
  if (Number(request.headers.get("content-length") ?? 0) > 16_384) return response({ error: "Solicitud demasiado grande." }, 413);
  try { data = await request.json(); } catch { return response({ error: "Solicitud JSON inválida." }, 400); }
  const action = String(data.action ?? "");
  const str = (key: string) => String(data[key] ?? "");
  if (action === "login") {
    if (!str("username").trim() || !str("password")) return response({ error: "Completa usuario y contraseña." }, 400);
    const name = str("username").trim();
    if (captchaRequired(name) && !checkChallenge(str("challengeId"), data.captcha)) {
      return response({ ok: false, error: "Verificación de seguridad incorrecta.", requireCaptcha: true }, 400);
    }
    const result = login(name, str("password"));
    if (!result.ok) return response({ ...result, requireCaptcha: result.status !== 423 }, result.status);
    const r = response({ ok: true });
    r.cookies.set("micampus_session", result.session, { httpOnly: true, sameSite: "lax", secure: false, path: "/", maxAge: 60 * 60 });
    return r;
  }
  if (action === "logout") {
    const session = request.cookies.get("micampus_session")?.value;
    if (isLoggedIn(session)) logout(session);
    const r = response({ ok: true });
    r.cookies.delete("micampus_session");
    return r;
  }
  if (action === "recovery-start") {
    if (!str("username").trim() || !str("birthDate")) return response({ error: "Ingresa tu usuario y fecha de nacimiento." }, 400);
    const result = await startRecovery(str("username"), str("birthDate"));
    return response(result, result.ok ? 200 : result.status);
  }
  if (action === "recovery-resend") {
    const result = await resendRecovery(str("requestId"));
    return response(result, result.ok ? 200 : result.status);
  }
  if (action === "recovery-verify") {
    const result = verifyRecovery(str("requestId"), str("code"));
    return response(result, result.ok ? 200 : result.status);
  }
  if (action === "recovery-reset") {
    const result = resetPassword(str("requestId"), str("resetToken"), str("password"), str("confirm"));
    return response(result, result.ok ? 200 : result.status);
  }
  return response({ error: "Acción desconocida." }, 400);
}
