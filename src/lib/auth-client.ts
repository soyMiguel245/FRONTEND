import type { Acceso } from "./contratos";
// Roles con portal habilitado (src/config/roles.ts). Se replica para mantener este módulo sin dependencias de alias.
const ROLES_CON_PORTAL = ["student", "teacher", "secretary", "cash", "well", "academic", "director", "admin"];
export type ApiResult = {
  ok: boolean;
  error?: string;
  email?: string;
  retryAfter?: number;
  remaining?: number;
  requestId?: string;
  id?: string;
  role?: string;
  requireCaptcha?: boolean;
  expiresAt?: number;
  nextSendAt?: number;
  requestsUsed?: number;
  limitResetAt?: number;
};

export type Challenge = { challengeId: string; question: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseApiResult(value: unknown): ApiResult | null {
  if (!isRecord(value)) return null;
  if (typeof value.ok !== "boolean") return null;
  const parsed: ApiResult = { ok: value.ok };
  const strings = ["error", "email", "requestId", "id", "role"] as const;
  const numbers = ["remaining", "retryAfter", "expiresAt", "nextSendAt", "requestsUsed", "limitResetAt"] as const;
  if ("remaining" in value && !Number.isSafeInteger(value.remaining)) return null;

  if ("requireCaptcha" in value) {
    if (typeof value.requireCaptcha !== "boolean") return null;
    parsed.requireCaptcha = value.requireCaptcha;
  }
  for (const key of strings) {
    if (!(key in value)) continue;
    if (typeof value[key] !== "string") return null;
    parsed[key] = value[key];
  }
  for (const key of numbers) {
    if (!(key in value)) continue;
    if (typeof value[key] !== "number" || !Number.isFinite(value[key]) || value[key] < 0) return null;
    parsed[key] = value[key];
  }
  return parsed;
}

function validSuccess(payload: Acceso, result: ApiResult) {
  if (!result.ok) return true;
  if (payload.action === "login") return typeof result.role === "string" && ROLES_CON_PORTAL.includes(result.role);
  if (payload.action === "recovery-start" || payload.action === "recovery-resend") {
    return typeof result.id === "string" && result.id.length > 0
      && Number.isFinite(result.expiresAt) && Number.isFinite(result.nextSendAt)
      && Number.isInteger(result.requestsUsed) && Number.isFinite(result.limitResetAt);
  }
  return true;
}

export async function fetchAuthChallenge(): Promise<Challenge> {
  const response = await fetch("/api/demo-auth", { cache: "no-store" });
  if (!response.ok) throw new Error("No se pudo obtener la verificación de seguridad.");
  const value: unknown = await response.json();
  if (!isRecord(value) || typeof value.challengeId !== "string" || typeof value.question !== "string") {
    throw new Error("El servidor devolvió una verificación inválida.");
  }
  return { challengeId: value.challengeId, question: value.question };
}

export async function authApi(payload: Acceso): Promise<ApiResult> {
  let response: Response;
  try {
    response = await fetch("/api/demo-auth", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), cache: "no-store",
    });
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor. Comprueba que Next.js esté ejecutándose." };
  }
  if (response.status === 401 && (payload.action === "changePassword" || payload.action.startsWith("email-"))) {
    salirPorSesion();
    return { ok: false, error: "Sesión vencida." };
  }
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    return { ok: false, error: "El servidor devolvió una respuesta inválida. Puedes intentarlo de nuevo." };
  }
  const result = parseApiResult(value);
  if (!result || !validSuccess(payload, result)) {
    return { ok: false, error: "El servidor devolvió una respuesta inválida. Puedes intentarlo de nuevo." };
  }
  return { ...result, ok: response.ok && result.ok !== false };
}
export const formatDuration = (s: number) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, "0")}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
export const passwordValid = (p: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&*?._-])[A-Za-z\d!@#$%&*?._-]{8,15}$/.test(p);
export const recoveryStorageKey = "micampus_recovery_draft";
export type RecoveryDraft = { requestId: string; expiresAt: number; nextSendAt: number; requestsUsed: number; limitResetAt?: number; verified?: boolean };
// Solo memoria de la pestaña. La prueba de restablecimiento viaja en cookie HttpOnly.
let recovery: RecoveryDraft | null = null;
export function readDraft(){return recovery}
export function saveDraft(value:RecoveryDraft|null){recovery=value}
export function salirPorSesion(){
  limpiarDatosDemo();
  window.location.replace("/login");
}
export async function cerrarSesion() {
  const result=await authApi({action:"logout"});
  if (!result.ok) return result.error ?? "No se pudo cerrar la sesión.";
  limpiarDatosDemo();
  window.location.replace("/login");
  return "";
}

export function limpiarDatosDemo() {
  recovery=null;
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith("micampus-") || key===recoveryStorageKey) sessionStorage.removeItem(key);
    }
  } catch {
    // La sesión del servidor ya se invalidó aunque el navegador bloquee el almacenamiento.
  }
}
