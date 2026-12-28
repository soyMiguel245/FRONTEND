// Transporte aislado. Nunca se envía correo desde la prueba.
Object.assign(process.env,{DEMO_EMAIL:"demo@example.invalid",RESEND_API_KEY:"test",MAIL_FROM:"test@example.invalid"});
let captured="";
global.fetch=async (_,init)=>{
  captured=JSON.parse(init.body).text.match(/\b\d{6}\b/)[0];
  return new Response("{}",{status:200});
};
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
const clientPath = path.join(__dirname, "../src/lib/auth-client.ts");
const clientJs = ts.transpileModule(fs.readFileSync(clientPath, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2021 }
}).outputText;
const clientModule = new Module(clientPath, module);
clientModule.filename = clientPath;
clientModule.paths = module.paths;
clientModule._compile(clientJs, clientPath);
const authClient = clientModule.exports;

(async () => {
  const teacher = api.login("87654321", "Contr@26");
  assert.equal(api.sessionUser(teacher.session).role, "teacher");
  assert.equal(api.sessionUser("invalida"), undefined);
  const email="nuevo@example.invalid";
  const other=api.login("87654321","Contr@26");
  const mail=(action,code="")=>api.recoveryEmail(teacher.session,action,email,"Contr@26",code);
  assert.equal((await mail("email-start")).ok,true);
  assert.notEqual((await mail("email-status")).email,email);
  assert.equal((await mail("email-confirm","error")).ok,false);
  assert.equal((await mail("email-confirm",captured)).ok,true);
  assert.equal((await mail("email-confirm",captured)).ok,false);
  assert.equal((await mail("email-status")).email,email);
  assert.equal(api.isLoggedIn(other.session),false);
  const student = api.login("12345678", "Contr@26");
  assert.equal(api.sessionUser(student.session).role, "student");
  assert.equal(api.changePassword(teacher.session,"Contr@26","Nueva123!","Nueva123!").ok,true);
  assert.equal(api.isLoggedIn(teacher.session),false);
  assert.equal(api.isLoggedIn(student.session),true);
  const renewed = api.login("87654321","Nueva123!");
  assert.equal(renewed.ok,true);
  api.sessionUser(renewed.session).expires=0;
  assert.equal(api.isLoggedIn(renewed.session),false);
  api.logout(student.session);
  assert.equal(api.isLoggedIn(student.session),false);
  const challenge = api.newChallenge();
  assert.equal(api.checkChallenge(challenge.challengeId, String(evalQuestion(challenge.question))), true);
  assert.equal(api.checkChallenge(challenge.challengeId, String(evalQuestion(challenge.question))), false, "El reto es de un solo uso");
  for (let attempt = 1; attempt <= 5; attempt++) {
    const result = api.login("12345678", "clave-incorrecta");
    assert.equal(api.captchaRequired("12345678"), attempt >= 3 && attempt < 5);
    assert.equal(result.status, attempt === 5 ? 423 : 401);
  }
  assert.equal(api.login("12345678", "Contr@26").status, 423, "Bloqueo de 15 minutos impide acceso incluso con clave correcta");
  assert.equal((await api.startRecovery("12345678", "2010-01-01")).ok, false, "Fecha errónea");
  const recovery = await api.startRecovery("12345678", "2000-01-01");
  assert.equal(recovery.ok, true);
  assert.match(captured, /^\d{6}$/);
  assert.equal(api.verifyRecovery(recovery.id, captured==="000000"?"111111":"000000").ok, false, "Código incorrecto");
  const verify = api.verifyRecovery(recovery.id, captured);
  assert.equal(verify.ok, true);
  assert.equal(api.verifyRecovery(recovery.id, captured).ok, false, "Código de un solo uso");
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "abc", "abc").ok, false, "Clave débil");
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "OtraClave2!", "NoCoincide2!").ok, false, "Claves diferentes");
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "OtraClave2!", "OtraClave2!").ok, true);
  assert.equal(api.resetPassword(recovery.id, verify.resetToken, "OtraClave2!", "OtraClave2!").ok, false, "Token de restablecimiento de un solo uso");
  assert.equal(api.login("12345678", "OtraClave2!").ok, true, "Inicia sesión con contraseña restablecida");
  // Probar los límites sin tener que esperar 60 segundos reales.
  const h = globalThis.__micampusDemoState;
  h.requests.clear();
  const [r1, concurrent] = await Promise.all([
    api.startRecovery("12345678", "2000-01-01"),
    api.startRecovery("12345678", "2000-01-01"),
  ]);
  assert.equal(concurrent.status, 429, "Un solo envío simultáneo por cuenta");
  assert.equal(r1.ok, true);
  assert.equal((await api.resendRecovery(r1.id)).status, 429, "Espera de 60 segundos");
  h.recoveries.get(r1.id).lastSent -= 61_000;
  h.requests.set("12345678", [Date.now() - 61_000]);
  const [resent, duplicate] = await Promise.all([api.resendRecovery(r1.id), api.resendRecovery(r1.id)]);
  assert.equal(resent.ok, true, "Primer reenvío");
  assert.equal(duplicate.status, 429);
  h.recoveries.get(r1.id).lastSent -= 61_000;
  h.requests.set("12345678", [Date.now() - 120_000, Date.now() - 61_000]);
  assert.equal((await api.resendRecovery(r1.id)).ok, true, "Segundo reenvío (tercera solicitud)");
  assert.equal((await api.resendRecovery(r1.id)).status, 429, "Máximo 3 solicitudes por hora");
  const originalFetch = global.fetch;
  try {
    global.fetch = async () => Response.json({ok:false,remaining:4}, {status:401});
    assert.equal((await authClient.authApi({action:"login",username:"demo",password:"ficticia"})).remaining,4);
    global.fetch = async () => new Response(JSON.stringify({ok:true,role:"student"}), {status:200});
    assert.deepEqual(await authClient.authApi({action:"login",username:"demo",password:"ficticia"}), {ok:true,role:"student"});
    global.fetch = async () => new Response(JSON.stringify([]), {status:200});
    const invalidBody = await authClient.authApi({action:"login",username:"demo",password:"ficticia"});
    assert.equal(invalidBody.ok, false);
    assert.match(invalidBody.error, /respuesta inválida/i);
    global.fetch = async () => new Response(JSON.stringify({role:"student"}), {status:200});
    const missingStatus = await authClient.authApi({action:"login",username:"demo",password:"ficticia"});
    assert.equal(missingStatus.ok, false);
    global.fetch = async () => new Response(JSON.stringify({ok:true}), {status:200});
    const missingRecoveryFields = await authClient.authApi({action:"recovery-start",username:"demo",birthDate:"2000-01-01"});
    assert.equal(missingRecoveryFields.ok, false);
    global.fetch = async () => new Response("no es JSON", {status:200});
    const invalidJson = await authClient.authApi({action:"login",username:"demo",password:"ficticia"});
    assert.equal(invalidJson.ok, false);
    assert.match(invalidJson.error, /respuesta inválida/i);
    global.fetch = async () => new Response(JSON.stringify({challengeId:"reto",question:"1 + 2 = ?"}), {status:200});
    assert.deepEqual(await authClient.fetchAuthChallenge(), {challengeId:"reto",question:"1 + 2 = ?"});
    global.fetch = async () => new Response(JSON.stringify({challengeId:3,question:"reto"}), {status:200});
    await assert.rejects(authClient.fetchAuthChallenge(), /verificación inválida/i);
    global.fetch = async () => { throw new TypeError("sin conexión"); };
    const offline = await authClient.authApi({action:"login",username:"demo",password:"ficticia"});
    assert.equal(offline.ok, false);
    assert.match(offline.error, /No se pudo conectar/i);
  } finally {
    global.fetch = originalFetch;
  }
  console.log("OK: reto, bloqueo, recuperación, OTP, restablecimiento y límites de reenvío.");
  console.log("OK: respuestas de auth-client validadas y fallo de red recuperable.");
})().catch(error => { console.error(error); process.exitCode = 1; });
function evalQuestion(question) {
  const parts = question.match(/^(\d+) \+ (\d+) = \?$/);
  if (!parts) throw Error("Reto mal formado");
  return Number(parts[1]) + Number(parts[2]);
}
