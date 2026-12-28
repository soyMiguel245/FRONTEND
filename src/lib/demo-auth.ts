// DEMOSTRACIÓN LOCAL. No utilizar este almacenamiento en producción.
import { createHash, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";

export type Role = import("@/config/roles").ActiveRole;
type Session = { pendingEmail?: { email:string; digest:string; expires:number; attempts:number }; username: string; role: Role; expires: number };
type User = { role: Role; username: string; birthDate: string; email: string; salt: string; passwordHash: string };
type Lock = { failed: number; until: number };
type Challenge = { answer: number; until: number };
type Recovery = {
  id: string; username: string; codeHash: string; expiresAt: number;
  lastSent: number; failedCode: number; verifiedTokenHash?: string;
  verifiedUntil?: number;
};
export type DemoState = {
  users: Map<string, User>;
  disabled?: Set<string>;
  locks: Map<string, Lock>;
  challenges: Map<string, Challenge>;
  recoveries: Map<string, Recovery>;
  requests: Map<string, number[]>;
  sessions: Map<string, Session>;
};

declare global { var __micampusDemoState: DemoState | undefined; }
const store = globalThis.__micampusDemoState ?? {
  users: new Map<string, User>(), locks: new Map<string, Lock>(),
  challenges: new Map<string, Challenge>(), recoveries: new Map<string, Recovery>(),
  requests: new Map<string, number[]>(), sessions: new Map<string, Session>(),
};
store.disabled ??= new Set<string>();
globalThis.__micampusDemoState = store;
const disabled = store.disabled;

// Cuentas institucionales de demostración (Programador 3). Variables opcionales DEMO_<ROL>_USER y DEMO_<ROL>_PASSWORD.
const claveDemo = "Contr@26";
const institucionales = {
  secretary: { env: "SECRETARY", user: "11111111" },
  cash: { env: "CASH", user: "22222222" },
  well: { env: "WELL", user: "33333333" },
  academic: { env: "ACADEMIC", user: "55555555" },
  director: { env: "DIRECTOR", user: "77777777" },
  admin: { env: "ADMIN", user: "44444444" },
} as const;
type Institucional = keyof typeof institucionales;
function credencialInicial(role: Role) {
  if (role === "student") return process.env.DEMO_PASSWORD ?? claveDemo;
  if (role === "teacher") return process.env.DEMO_TEACHER_PASSWORD ?? claveDemo;
  const cuenta = institucionales[role];
  return process.env[`DEMO_${cuenta.env}_PASSWORD`] ?? claveDemo;
}

const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const safeEqual = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
function encryptPassword(password: string, salt: string) {
  return scryptSync(password, salt, 64).toString("hex");
}
function getDemoUser(role: "student" | "teacher"): User | null {
  if (process.env.NODE_ENV !== "development") return null;
  const teacher = role === "teacher";
  const username = (teacher ? process.env.DEMO_TEACHER_USER ?? "87654321" : process.env.DEMO_USER ?? "12345678").trim();
  if (teacher && username === (process.env.DEMO_USER ?? "12345678").trim()) return null;
  let user = store.users.get(username);
  if (!user) {
    const salt = randomBytes(16).toString("hex");
    user = {
      role, username, birthDate: teacher ? process.env.DEMO_TEACHER_BIRTHDATE ?? "1985-01-01" : process.env.DEMO_BIRTHDATE ?? "2000-01-01",
      email: teacher ? process.env.DEMO_TEACHER_EMAIL ?? "" : process.env.DEMO_EMAIL ?? "", salt,
      passwordHash: encryptPassword(credencialInicial(role), salt),
    };
    store.users.set(username, user);
  }
  return user;
}
function getInstitutionalUser(role: Institucional): User | null {
  if (process.env.NODE_ENV !== "development") return null;
  const cuenta = institucionales[role];
  const username = (process.env[`DEMO_${cuenta.env}_USER`] ?? cuenta.user).trim();
  const existing = store.users.get(username);
  if (existing) return existing.role === role ? existing : null;
  const salt = randomBytes(16).toString("hex");
  const user: User = { role, username, birthDate: process.env[`DEMO_${cuenta.env}_BIRTHDATE`] ?? "1980-01-01", email: process.env[`DEMO_${cuenta.env}_EMAIL`] ?? "", salt, passwordHash: encryptPassword(credencialInicial(role), salt) };
  store.users.set(username, user);
  return user;
}
function userByName(name: string) {
  getDemoUser("student");
  getDemoUser("teacher");
  for (const role of Object.keys(institucionales) as Institucional[]) getInstitutionalUser(role);
  return store.users.get(name.trim());
}
export function accountActive(username: string) {
  return !disabled.has(username.trim());
}
export function manageAccess(id:string,action:"desbloquear"|"revocar"){
  if(!userByName(id))return false;
  if(action==="desbloquear") store.locks.delete(id);
  else {
    for(const [key,session] of store.sessions) if(session.username===id)store.sessions.delete(key);
    for(const [key,r] of store.recoveries) if(r.username===id)store.recoveries.delete(key);
  }
  return true;
}

/** Activa o desactiva una cuenta del adaptador demo y revoca sus sesiones. */
export function setAccountActive(username: string, active: boolean) {
  const name = username.trim();
  if (!userByName(name)) return false;
  if (active) disabled.delete(name);
  else {
    disabled.add(name);
    manageAccess(name,"revocar");
  }
  return true;
}
/** Restablece la contraseña inicial configurada para la demostración. Nunca la devuelve. */
export function resetAccount(username: string) {
  const user = userByName(username);
  if (!user) return false;
  updatePassword(user, credencialInicial(user.role));
  return true;
}
function cleanup() {
  const now = Date.now();
  for (const [id, session] of store.sessions) if (session.expires <= now) store.sessions.delete(id);
  for (const [id, challenge] of store.challenges) if (challenge.until < now) store.challenges.delete(id);
  for (const [id, recovery] of store.recoveries) if (recovery.expiresAt + 600_000 < now) store.recoveries.delete(id);
}
export function newChallenge() {
  cleanup();
  const a = randomInt(2, 10), b = randomInt(2, 10), id = randomBytes(18).toString("hex");
  store.challenges.set(id, { answer: a + b, until: Date.now() + 300_000 });
  return { challengeId: id, question: `${a} + ${b} = ?` };
}
export function checkChallenge(id: string, answer: unknown) {
  const current = store.challenges.get(id);
  store.challenges.delete(id); // Uso único
  return !!current && Date.now() < current.until && String(current.answer) === String(answer).trim();
}
// Solo pedimos el reto matemático tras tres intentos fallidos.
// Esta regla se aplica en el servidor, no únicamente al renderizado del formulario.
export function captchaRequired(username: string) {
  const attempt = store.locks.get(username.trim());
  return !!attempt && attempt.failed >= 3 && attempt.until === 0;
}
export function login(username: string, password: string) {
  const name = username.trim();
  const now = Date.now();
  cleanup();
  const counter = store.locks.get(name) ?? { failed: 0, until: 0 };
  if (counter.until > now) return { ok: false as const, status: 423, error: "Acceso bloqueado temporalmente durante 15 minutos.", retryAfter: Math.ceil((counter.until - now) / 1000) };
  if (counter.until) { counter.failed = 0; counter.until = 0; }
  const user = userByName(name);
  const valid = user && accountActive(name) ? safeEqual(user.passwordHash, encryptPassword(password, user.salt)) : false;
  if (!valid) {
    counter.failed += 1;
    if (counter.failed >= 5) {
      counter.until = now + 15 * 60_000;
      store.locks.set(name, counter);
      return { ok: false as const, status: 423, error: "Acceso bloqueado temporalmente durante 15 minutos.", retryAfter: 900 };
    }
    store.locks.set(name, counter);
    return { ok: false as const, status: 401, error: "Usuario o contraseña incorrectos.", remaining: 5 - counter.failed };
  }
  store.locks.delete(name);
  const session = randomBytes(32).toString("hex");
  if (!user) throw new Error("Cuenta no disponible");
  store.sessions.set(hash(session), {username: name, role: user.role, expires: Date.now() + 3600000});
  return { ok: true as const, session, role: user.role };
}
export function isLoggedIn(session?: string) {
  return !!sessionUser(session);
}
export function sessionUser(token?: string) {
  if (!token || process.env.NODE_ENV !== "development") return;
  const session = store.sessions.get(hash(token));
  if (session && session.expires > Date.now() && accountActive(session.username)) return session;
  logout(token);
}
export function logout(session?: string) {
  if (session) store.sessions.delete(hash(session));
}
export const passwordPolicy = (value: string) =>
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&*?._-])[A-Za-z\d!@#$%&*?._-]{8,15}$/.test(value);

async function deliverCode(email: string, code: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.MAIL_FROM;
  if (apiKey && sender && email) {
    const result = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "User-Agent": "MiCAMPUS/1.0" },
      body: JSON.stringify({ from: sender, to: [email], subject: "Código de recuperación MiCAMPUS", text: `Tu código de recuperación es ${code}. Vence en 10 minutos. Si no solicitaste este código, ignora este mensaje.` }),
      cache: "no-store",
    });
    if (!result.ok) throw new Error("El servicio de correo no pudo enviar el código.");
    return;
  }
  throw new Error("El correo institucional todavía no está configurado.");
}

export async function recoveryEmail(token:string|undefined, action:string, email:string, current:string, code:string) {
  const session=sessionUser(token);
  const user=session && store.users.get(session.username);
  if(!session || !user) return {ok:false,status:401,error:"Sesión vencida."};
  if(action==="email-status") return {ok:true,email:user.email};
  if(action==="email-confirm"){
    const pending=session.pendingEmail;
    if(!pending || Date.now()>=pending.expires || pending.attempts>=5)
      return {ok:false,status:400,error:"Solicita otro código."};
    pending.attempts++;
    if(!safeEqual(pending.digest,hash(pending.email+code)))
      return {ok:false,status:400,error:"Código incorrecto."};
    user.email=pending.email;
    delete session.pendingEmail;
    for(const [key,r] of store.recoveries) if(r.username===user.username) store.recoveries.delete(key);
    for(const [key,r] of store.sessions) if(r.username===user.username && r!==session) store.sessions.delete(key);
    return {ok:true,email:user.email};
  }
  if(!/^\S+@\S+\.\S+$/.test(email)||email.length>150) return {ok:false,status:400,error:"Revisa el correo."};
  const now=Date.now(), history=requestHistory(user.username);
  if(history.length>=3 || now-(history.at(-1)??0)<60000)
    return {ok:false,status:429,error:"Espera un minuto entre solicitudes. Máximo tres por hora."};
  history.push(now);
  if(!safeEqual(user.passwordHash,encryptPassword(current,user.salt)))
    return {ok:false,status:403,error:"Contraseña actual incorrecta."};
  const otp=generateCode();
  try { await deliverCode(email,otp); }
  catch {return {ok:false,status:503,error:"No se pudo enviar el código. Revisa la configuración de correo."};}
  session.pendingEmail={email,digest:hash(email+otp),expires:now+600000,attempts:0};
  return {ok:true};
}

const sendingRecovery = new Set<string>();
function requestHistory(username: string) {
  const history = (store.requests.get(username) ?? []).filter(t => t > Date.now() - 3_600_000);
  store.requests.set(username, history);
  return history;
}
function generateCode() { return String(randomInt(0, 1_000_000)).padStart(6, "0"); }
export async function startRecovery(username: string, birthDate: string) {
  const user = userByName(username);
  if (!user || !accountActive(user.username) || user.birthDate !== birthDate) return { ok: false as const, status: 404, error: "Usuario no encontrado o datos no coincidentes." };
  const history = requestHistory(user.username);
  if (history.length >= 3) return { ok: false as const, status: 429, error: "Se alcanzó el límite de 3 solicitudes por hora.", retryAfter: Math.ceil((history[0] + 3_600_000 - Date.now()) / 1000) };
  const last = history[history.length - 1];
  if (last && Date.now() - last < 60_000) return { ok: false as const, status: 429, error: "Debes esperar antes de solicitar otro código.", retryAfter: Math.ceil((last + 60_000 - Date.now()) / 1000) };
  const address=user.email;
  const code = generateCode(), now = Date.now(), id = randomBytes(24).toString("hex");
  if (sendingRecovery.has(user.username)) return {ok:false as const,status:429,error:"Ya hay un envío en curso."};
  sendingRecovery.add(user.username);
  try {
    await deliverCode(address, code);
    if(!accountActive(user.username)||user.email!==address)return {ok:false as const,status:409,error:"Los datos de acceso cambiaron."};
    for (const [key, value] of store.recoveries) if (value.username === user.username) store.recoveries.delete(key);
    history.push(now);
    store.recoveries.set(id, { id, username: user.username, codeHash: hash(id + code), expiresAt: now + 600_000, lastSent: now, failedCode: 0 });
    return { ok: true as const, id, expiresAt: now + 600_000, nextSendAt: now + 60_000, requestsUsed: history.length, limitResetAt: history[0] + 3_600_000 };
  } catch { return { ok: false as const, status: 503, error: "No se pudo enviar el código. Verifica el correo de recuperación y el servicio de envío." }; } finally {
    sendingRecovery.delete(user.username);
  }
}
export async function resendRecovery(id: string) {
  const recovery = store.recoveries.get(id);
  if (!recovery || recovery.verifiedTokenHash) return { ok: false as const, status: 404, error: "No existe una solicitud activa." };
  const user = userByName(recovery.username);
  if (!user) return { ok: false as const, status: 404, error: "Usuario no encontrado." };
  const history = requestHistory(user.username), now = Date.now();
  if (history.length >= 3) return { ok: false as const, status: 429, error: "Se alcanzó el límite de 3 solicitudes por hora.", retryAfter: Math.ceil((history[0] + 3_600_000 - now) / 1000) };
  if (now - recovery.lastSent < 60_000) return { ok: false as const, status: 429, error: "Debes esperar antes de reenviar el código.", retryAfter: Math.ceil((recovery.lastSent + 60_000 - now) / 1000) };
  const code = generateCode();
  if (sendingRecovery.has(user.username)) return {ok:false as const,status:429,error:"Ya hay un envío en curso."};
  sendingRecovery.add(user.username);
  try {
    await deliverCode(user.email, code);
    if(store.recoveries.get(id)!==recovery || recovery.verifiedTokenHash)return {ok:false as const,status:409,error:"La solicitud ya no está activa."};
    history.push(now);
    recovery.codeHash = hash(id + code);
    recovery.expiresAt = now + 600_000;
    recovery.lastSent = now;
    recovery.failedCode = 0;
    recovery.verifiedTokenHash = undefined;
    recovery.verifiedUntil = undefined;
    return { ok: true as const, id, expiresAt: recovery.expiresAt, nextSendAt: now + 60_000, requestsUsed: history.length, limitResetAt: history[0] + 3_600_000 };
  } catch { return { ok: false as const, status: 503, error: "No se pudo enviar el código. Verifica el correo de recuperación y el servicio de envío." }; } finally {
    sendingRecovery.delete(user.username);
  }
}
export function verifyRecovery(id: string, code: string) {
  const recovery = store.recoveries.get(id);
  if (!recovery) return { ok: false as const, status: 404, error: "Solicitud inexistente o vencida." };
  if (Date.now() >= recovery.expiresAt) return { ok: false as const, status: 410, error: "El código venció. Solicita uno nuevo." };
  if (recovery.failedCode >= 5) return { ok: false as const, status: 429, error: "Demasiados intentos de verificación." };
  if (!/^\d{6}$/.test(code) || !safeEqual(recovery.codeHash, hash(id + code))) {
    recovery.failedCode++;
    return { ok: false as const, status: 400, error: "Código incorrecto." };
  }
  const resetToken = randomBytes(32).toString("hex");
  recovery.verifiedTokenHash = hash(resetToken);
  recovery.verifiedUntil = Date.now() + 600_000;
  recovery.codeHash = "";
  return { ok: true as const, resetToken };
}
export function resetPassword(id: string, token: string, nextPassword: string, confirm: string) {
  const rec = store.recoveries.get(id);
  if (!rec || !rec.verifiedTokenHash || !rec.verifiedUntil || rec.verifiedUntil <= Date.now() || !safeEqual(rec.verifiedTokenHash, hash(token))) {
    return { ok: false as const, status: 403, error: "La verificación no es válida o venció." };
  }
  if (!passwordPolicy(nextPassword)) return { ok: false as const, status: 400, error: "La contraseña debe tener de 8 a 15 caracteres, mayúscula, minúscula, número y símbolo." };
  if (nextPassword !== confirm) return { ok: false as const, status: 400, error: "Las contraseñas no coinciden." };
  const user = userByName(rec.username);
  if (!user) return { ok: false as const, status: 404, error: "Usuario no encontrado." };
  return updatePassword(user, nextPassword);
}

function updatePassword(user: User, password: string) {
  user.salt = randomBytes(16).toString("hex");
  user.passwordHash = encryptPassword(password, user.salt);
  store.locks.delete(user.username);
  for (const [key, rec] of store.recoveries) if (rec.username === user.username) store.recoveries.delete(key);
  for (const [key, session] of store.sessions) if (session.username === user.username) store.sessions.delete(key);
  return { ok: true as const };
}

export function changePassword(token: string | undefined, current: string, next: string, confirm: string) {
  const session = sessionUser(token);
  const user = session && store.users.get(session.username);
  if (!user) return {ok:false, status:401, error:"Sesión vencida."} as const;
  if (!passwordPolicy(next) || next !== confirm || next === current)
    return {ok:false, status:400, error:"Verifica la nueva contraseña y su confirmación. Debe ser distinta de la actual."} as const;
  if (!safeEqual(user.passwordHash, encryptPassword(current, user.salt))) {
    logout(token);
    return {ok:false, status:401, error:"Contraseña incorrecta. Vuelve a iniciar sesión."} as const;
  }
  return updatePassword(user, next);
}