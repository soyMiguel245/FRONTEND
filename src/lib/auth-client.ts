export type ApiResult = Record<string, unknown> & { ok?: boolean; error?: string; devCode?: string; retryAfter?: number; requestId?: string };
export async function authApi(payload: Record<string, unknown>): Promise<ApiResult> {
  try {
    const result = await fetch("/api/demo-auth", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload), cache: "no-store",
    });
    const json = (await result.json()) as ApiResult;
    return { ...json, ok: result.ok && json.ok !== false };
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor. Comprueba que Next.js esté ejecutándose." };
  }
}
export const formatDuration = (s: number) => `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, "0")}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
export const passwordValid = (p: string) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&*?._-])[A-Za-z\d!@#$%&*?._-]{8,15}$/.test(p);
export const recoveryStorageKey = "micampus_recovery_draft";
export type RecoveryDraft = { requestId: string; expiresAt: number; nextSendAt: number; requestsUsed: number; limitResetAt?: number; devCode?: string; resetToken?: string };
export function readDraft(): RecoveryDraft | null {
  try { const value = sessionStorage.getItem(recoveryStorageKey); return value ? JSON.parse(value) as RecoveryDraft : null; } catch { return null; }
}
export function saveDraft(value: RecoveryDraft) { sessionStorage.setItem(recoveryStorageKey, JSON.stringify(value)); }
