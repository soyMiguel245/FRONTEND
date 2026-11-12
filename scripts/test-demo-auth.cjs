/* eslint-disable @typescript-eslint/no-require-imports */
// Pruebas de reglas del prototipo (sin servidor web ni base de datos).
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const assert = require("node:assert/strict");
const ts = require("typescript");
process.env.NODE_ENV = "development";
const sourcePath = path.join(__dirname, "../src/lib/demo-auth.ts");
const js = ts.transpileModule(fs.readFileSync(sourcePath, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 }
}).outputText;
const m = new Module(sourcePath, module);
m.filename = sourcePath;
m.paths = module.paths;
m._compile(js, sourcePath);
const api = m.exports;

(async () => {
  const challenge = api.newChallenge();
  assert.equal(api.checkChallenge(challenge.challengeId, String(evalQuestion(challenge.question))), true);
  assert.equal(api.checkChallenge(challenge.challengeId, String(evalQuestion(challenge.question))), false, "El reto es de un solo uso");
  for (let attempt = 1; attempt <= 5; attempt++) {
    const result = api.login("12345678", "clave-incorrecta");
    assert.equal(result.status, attempt === 5 ? 423 : 401);
  }
  assert.equal(api.login("12345678", "Demo1234!").status, 423, "Bloqueo de 15 minutos impide acceso incluso con clave correcta");
  assert.equal((await api.startRecovery("12345678", "2010-01-01")).ok, false, "Fecha errónea");
  const recovery = await api.startRecovery("12345678", "2000-01-01");
  assert.equal(recovery.ok, true);
  assert.match(recovery.devCode, /^\d{6}$/);
  assert.equal(api.verifyRecovery(recovery.id, "000000").ok, false, "Código incorrecto");
  const verify = api.verifyRecovery(recovery.id, recovery.devCode);
  assert.equal(verify.ok, true);
  assert.equal(api.verifyRecovery(recovery.id, recovery.devCode).ok, false, "Código de un solo uso");
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "abc", "abc").ok, false, "Clave débil");
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "OtraClave2!", "NoCoincide2!").ok, false, "Claves diferentes");
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "OtraClave2!", "OtraClave2!").ok, true);
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "OtraClave2!", "OtraClave2!").ok, false, "Token de restablecimiento de un solo uso");
  assert.equal(api.login("12345678", "OtraClave2!").ok, true, "Inicia sesión con contraseña restablecida");
  // Probar los límites sin tener que esperar 60 segundos reales.
  const h = globalThis.__micampusDemoState;
  h.requests.clear();
  const r1 = await api.startRecovery("12345678", "2000-01-01");
  assert.equal(r1.ok, true);
  assert.equal((await api.resendRecovery(r1.id)).status, 429, "Espera de 60 segundos");
  h.recoveries.get(r1.id).lastSent -= 61_000;
  h.requests.set("12345678", [Date.now() - 61_000]);
  assert.equal((await api.resendRecovery(r1.id)).ok, true, "Primer reenvío");
  h.recoveries.get(r1.id).lastSent -= 61_000;
  h.requests.set("12345678", [Date.now() - 120_000, Date.now() - 61_000]);
  assert.equal((await api.resendRecovery(r1.id)).ok, true, "Segundo reenvío (tercera solicitud)");
  assert.equal((await api.resendRecovery(r1.id)).status, 429, "Máximo 3 solicitudes por hora");
  console.log("OK: reto, bloqueo, recuperación, OTP, restablecimiento y límites de reenvío.");
})().catch(error => { console.error(error); process.exitCode = 1; });
function evalQuestion(question) {
  const parts = question.match(/^(\d+) \+ (\d+) = \?$/);
  if (!parts) throw Error("Reto mal formado");
  return Number(parts[1]) + Number(parts[2]);
}
