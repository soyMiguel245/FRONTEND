import {menusPermitidos} from "@/config/menus";
import {gestionActual} from "@/lib/demo-enlace";
import { NextRequest, NextResponse } from "next/server";
import { recoveryEmail, sessionUser, changePassword, captchaRequired, checkChallenge, isLoggedIn, login, logout, newChallenge, resendRecovery, resetPassword, startRecovery, verifyRecovery } from "@/lib/demo-auth";

const response = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") return response({ error: "Ruta exclusiva de demostración local." }, 404);
  if (request.nextUrl.searchParams.has("session")) {
    const session=sessionUser(request.cookies.get("micampus_session")?.value);
    return session ? response({role:session.role,menus:menusPermitidos(gestionActual()?.menus,session.role,session.username),remaining:session.expires-Date.now()}) : response({ok:false},401);
  }
  return response(newChallenge());
}
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV !== "development") return response({ error: "Ruta exclusiva de demostración local." }, 404);
  if (request.headers.get("origin") !== request.nextUrl.origin || !request.headers.get("content-type")?.startsWith("application/json")) return response({error:"Solicitud no permitida."},403);
  let data: Record<string, unknown>;
  if (Number(request.headers.get("content-length") ?? 0) > 16_384) return response({ error: "Solicitud demasiado grande." }, 413);
  try { data = await request.json(); } catch { return response({ error: "Solicitud JSON inválida." }, 400); }
  if (!data || typeof data !== "object" || Array.isArray(data)) return response({error:"Solicitud inválida."},400);
  const action = String(data.action ?? "");
  const str = (key: string) => String(data[key] ?? "");

  if (["email-status","email-start","email-confirm"].includes(action)) {
    const result=await recoveryEmail(request.cookies.get("micampus_session")?.value,action,str("email").trim(),str("current"),str("code"));
    return response(result,result.status??200);
  }
  if (action === "changePassword") {
    const result = changePassword(request.cookies.get("micampus_session")?.value, str("current"), str("password"), str("confirm"));
    const reply = response(result, result.ok ? 200 : result.status);
    if (result.ok || result.status === 401) reply.cookies.delete("micampus_session");
    return reply;
  }
  if (action === "login") {
    if (!str("username").trim() || !str("password")) return response({ error: "Completa usuario y contraseña." }, 400);
    const name = str("username").trim();
    if (captchaRequired(name) && !checkChallenge(str("challengeId"), data.captcha)) {
      return response({ ok: false, error: "Verificación de seguridad incorrecta.", requireCaptcha: true }, 400);
    }
    const result = login(name, str("password"));
    if (!result.ok) return response({ ...result, requireCaptcha: captchaRequired(name) }, result.status);
    logout(request.cookies.get("micampus_session")?.value);
    const r = response({ ok: true, role: result.role });
    r.cookies.set("micampus_session", result.session, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol==="https:", path: "/", maxAge: 60 * 60 });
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
    if (!result.ok) return response(result,result.status);
    const reply=response({ok:true});
    reply.cookies.set("micampus_reset",result.resetToken,{httpOnly:true,secure:request.nextUrl.protocol==="https:",sameSite:"strict",path:"/api/demo-auth",maxAge:600});
    return reply;
  }
  if (action === "recovery-reset") {
    const result = resetPassword(str("requestId"), request.cookies.get("micampus_reset")?.value ?? "", str("password"), str("confirm"));
    const reply=response(result, result.ok ? 200 : result.status);
    if(result.ok) reply.cookies.set("micampus_reset","",{path:"/api/demo-auth",maxAge:0});
    return reply;
  }
  return response({ error: "Acción desconocida." }, 400);
}
