// Transporte aislado. Nunca se envía correo desde la prueba.
Object.assign(process.env,{DEMO_EMAIL:"demo@example.invalid",RESEND_API_KEY:"test",MAIL_FROM:"test@example.invalid"});
let captured="";
global.fetch=async (_,init)=>{
  captured=JSON.parse(init.body).text.match(/\b\d{6}\b/)[0];
  return new Response("{}",{status:200});
};
﻿// Ejercita los Route Handlers reales en memoria, sin alterar las cuentas del servidor de desarrollo.
const assert = require("node:assert/strict");
const { NextRequest } = require("next/server");
const cargar = require("./cargar-demo.cjs");
Object.assign(process.env, {
  NODE_ENV:"development", NEXT_PUBLIC_DEMO_CON_REGISTROS:"1",
  DEMO_USER:"12345678", DEMO_PASSWORD:"Demo1234!", DEMO_BIRTHDATE:"2000-01-01",
  DEMO_TEACHER_USER:"87654321", DEMO_TEACHER_PASSWORD:"Docente9!"
});
const auth = cargar("app/api/demo-auth/route");
const registros = cargar("app/api/demo-academico/route");
const hoy = "2026-11-19";
cargar("lib/academico").fechaLocal = () => hoy;
const origin = "http://localhost:3092";
function request(body, cookie="", query="") {
  const headers = {origin, cookie};
  if (body && !(body instanceof FormData)) {
    headers["content-type"]="application/json";
    body=JSON.stringify(body);
  }
  return new NextRequest(origin+"/api/demo"+query,{method:body?"POST":"GET",headers,body});
}
async function acceso(body,status=200,cookie="") {
  const res=await auth.POST(request(body,cookie));
  assert.equal(res.status,status,body.action);
  return res;
}
const credenciales={action:"login",username:"12345678",password:"Demo1234!"};
async function iniciar(datos) {
  const cookie=(await acceso(datos)).cookies.get("micampus_session");
  assert.ok(cookie.httpOnly);
  return "micampus_session="+cookie.value;
}
const leer=async cookie=>(await registros.GET(request(undefined,cookie))).json();
async function enviar(cookie,op,status=200,archivos=[],version) {
  const body=new FormData();
  body.set("version",String(version ?? (await leer(cookie)).version));
  body.set("operacion",JSON.stringify(op));
  for(const f of archivos) body.append("archivo",f);
  const res=await registros.POST(request(body,cookie));
  const datos=await res.json();
  assert.equal(res.status,status,op.accion+" "+(datos.error??""));
  return datos;
}
async function probar() {
  const alumno=await iniciar(credenciales);
  const docente=await iniciar({action:"login",username:"87654321",password:"Docente9!"});
  assert.equal((await registros.GET(request())).status,401);
  const identidadAlumno=(await leer(alumno)).identidad;
  assert.equal(identidadAlumno.nombre,"VALERIA QUISPE HUAMÁN");
  assert.equal(identidadAlumno.documento,"12345678");
  const identidadDocente=(await leer(docente)).identidad;
  assert.equal(identidadDocente.nombre,"Lucía Mendoza Rojas");
  assert.equal(identidadDocente.documento,"87654321");
  assert.equal(identidadDocente.informacionPersonal,undefined);
  assert.equal(identidadDocente.informacionAcademica,undefined);
  for(const accion of ["contacto","asistencia","notas","disponibilidad","observacion","material","retirar","quitarMaterial","resolver","publicar"]) {
    await enviar(alumno,{accion},403);
  }
  for(const accion of ["matricula","recibo","personal","hogar","publicar","aprobar"]) {
    await enviar(docente,{accion},403);
  }
  const cargaId="CA-26B-DA";
  await enviar(docente,{accion:"asistencia",cargaId,fecha:hoy,marcas:{"EST-01":"Presente","EST-02":"Ausente"}});
  const fila={ue1:"13",ue2:"16",final:"17"};
  await enviar(docente,{accion:"notas",cargaId,notas:{"EST-01":fila,"EST-02":fila},cerrar:false});
  const franja={accion:"disponibilidad",dia:"Lunes",inicio:"08:00",fin:"10:00"};
  await enviar(docente,franja,409,[],0);
  await enviar(docente,franja);
  const guardado=await leer(docente);
  assert.equal(guardado.franjas.length,1);
  assert.equal(guardado.sesiones.length,1);
  assert.equal(guardado.actas[cargaId].notas["EST-01"].final,"17");
  assert.equal((await leer(alumno)).sesiones.length,0);
  const paso=(paso,cupon)=>enviar(alumno,{accion:"matricula",valor:{paso,declaracionAceptada:!!cupon,seleccion:["DA04"],cupon,beneficio:"",encuestas:{bienestar:["Sí","No","Sí"]}}});
  await paso(1);await paso(2);await paso(3);await paso(3,{importe:1});
  const cupon=(await leer(alumno)).matricula.cupon;
  assert.equal(cupon.importe,120);
  const pago={accion:"recibo",operacion:"12345",cupon:cupon.codigo,importe:120,fecha:hoy};
  const pdf=contenido=>new File([contenido],"prueba.pdf",{type:"application/pdf"});
  const archivo=pdf("%PDF-1.4\n%%EOF");
  await enviar(alumno,pago,400,[pdf("inválido")]);
  await enviar(alumno,pago,400,[archivo,archivo,archivo,archivo]);
  await enviar(alumno,pago,400,[pdf(new Uint8Array(5242881))]);
  await enviar(alumno,pago,200,[archivo]);
  await enviar(alumno,{...pago,operacion:"12346"},200,[archivo]);
  await enviar(alumno,{accion:"subsanar",id:"EXP-E01",texto:"Corrección"},200,[archivo]);
  const otraSesion=await iniciar(credenciales);
  const estado=await leer(otraSesion);
  assert.equal(estado.recibos.length,2);
  assert.equal(estado.casos[0].estado,"En evaluación");
  const query="?archivo="+estado.recibos[0].documento.id;
  assert.equal((await registros.GET(request(undefined,docente,query))).status,404);
  const descarga=await registros.GET(request(undefined,otraSesion,query));
  assert.equal(await descarga.text(),await archivo.text());
  console.log("OK · Roles, versiones, persistencia entre sesiones, matrícula, comprobantes y adjuntos");
  for(let intento=1;intento<=5;intento++) {
    const datos={...credenciales,password:"incorrecta"};
    if(intento>3) {
      await acceso(datos,400);
      const reto=await (await auth.GET(request())).json();
      datos.challengeId=reto.challengeId;
      datos.captcha=String(reto.question.match(/\d+/g).reduce((a,v)=>a+Number(v),0));
    }
    const result=await (await acceso(datos,intento===5?423:401)).json();
    if(intento<5)assert.equal(result.requireCaptcha,intento>=3);
    else assert.equal(result.retryAfter,900);
  }
  await acceso(credenciales,423);
  const recovery=await (await acceso({action:"recovery-start",username:"12345678",birthDate:"2000-01-01"})).json();
  assert.equal("devCode" in recovery,false);
  const verify={action:"recovery-verify",requestId:recovery.id,code:captured};
  const token=(await acceso(verify)).cookies.get("micampus_reset");
  assert.ok(token.httpOnly);
  const reset={action:"recovery-reset",requestId:verify.requestId,password:"Nueva123!",confirm:"Nueva123!"};
  await acceso(reset,200,"micampus_reset="+token.value);
  assert.ok(!(await auth.POST(request(reset,"micampus_reset="+token.value))).ok);
  assert.equal((await registros.GET(request(undefined,alumno))).status,401);
  process.env.NODE_ENV="production";
  assert.equal((await registros.GET(request(undefined,docente))).status,404);
  assert.equal((await auth.GET(request())).status,404);
  console.log("OK · CAPTCHA, bloqueo 900 s, OTP, revocación y exclusión en producción");
}
probar().catch(error=>{console.error(error);process.exitCode=1;});
