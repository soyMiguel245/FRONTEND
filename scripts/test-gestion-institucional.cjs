// Ejercita el adaptador de gestión institucional (Unidad Académica, Dirección General y Administrador/TIC)
// con los Route Handlers reales en memoria y usuarios ficticios.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { NextRequest } = require("next/server");
const cargar = require("./cargar-demo.cjs");
Object.assign(process.env, { NODE_ENV:"development", NEXT_PUBLIC_DEMO_CON_REGISTROS:"1" });
const auth = cargar("app/api/demo-auth/route");
const gestion = cargar("app/api/demo-gestion/route");
const hoy = "2026-11-19";
cargar("lib/academico").fechaLocal = () => hoy;
const reglas = cargar("lib/gestion");
const origin = "http://localhost:3093";

function request(body, cookie = "", query = "", extra = {}) {
  const headers = { origin, cookie, ...extra };
  if (body !== undefined) headers["content-type"] = "application/json";
  return new NextRequest(origin + "/api/demo" + query, { method: body !== undefined ? "POST" : "GET", headers, body: body !== undefined ? JSON.stringify(body) : undefined });
}
async function login(username, password, status = 200) {
  const res = await auth.POST(request({ action:"login", username, password }));
  assert.equal(res.status, status, "login " + username);
  if (status !== 200) return "";
  const cookie = res.cookies.get("micampus_session");
  return "micampus_session=" + cookie.value;
}
async function leer(cookie, status = 200) {
  const res = await gestion.GET(request(undefined, cookie));
  assert.equal(res.status, status);
  return res.json();
}
async function operar(cookie, operacion, status = 200, version) {
  const actual = version ?? (await leer(cookie)).datos.version;
  const res = await gestion.POST(request({ version: actual, operacion }, cookie));
  const json = await res.json();
  assert.equal(res.status, status, operacion.accion + " → " + JSON.stringify(json));
  return json;
}

(async () => {
  // Reglas puras
  const base = { dia:"Lunes", inicio:"08:00", fin:"10:00", docenteId:"D1", ambiente:"Lab 1", programa:"P", ciclo:"IV" };
  assert.equal(reglas.hayCruce({ ...base, docenteId:"D2", ambiente:"lab 1 ", programa:"Q" }, [base]), true, "mismo ambiente");
  assert.equal(reglas.hayCruce({ ...base, ambiente:"Lab 2", programa:"Q" }, [base]), true, "mismo docente");
  assert.equal(reglas.hayCruce({ ...base, docenteId:"D2", ambiente:"Lab 2" }, [base]), true, "mismo grupo");
  assert.equal(reglas.hayCruce({ ...base, inicio:"10:00", fin:"12:00" }, [base]), false, "contiguo sin cruce");
  assert.equal(reglas.urlInstitucional("https://sigaest.example.edu.pe"), true);
  assert.equal(reglas.urlInstitucional("http://sigaest.example.edu.pe"), false);
  assert.equal(reglas.urlInstitucional("https://usuario:clave@example.edu.pe"), false);
  assert.equal(reglas.urlInstitucional("javascript:alert(1)"), false);
  assert.ok(reglas.csv(["A"], [["=HYPERLINK(1)"]]).includes("'=HYPERLINK"), "CSV neutraliza fórmulas");

  // Acceso
  await leer("", 401);
  const estudiante = await login("12345678", "Demo1234!");
  await leer(estudiante, 403);
  const ua = await login("55555555", "Unidad2026!");
  const dg = await login("77777777", "Direccion26!");
  const ti = await login("44444444", "Admin2026!");
  // Ambas interfaces conviven en /api/demo-gestion. El selector no concede permisos.
  for (const [rol, id] of [["secretary","11111111"],["cash","22222222"],["well","33333333"]]) {
    const area = await login(id, "Contr@26");
    const query = "?rol=" + rol;
    await leer(area, 403);
    assert.equal((await gestion.GET(request(undefined, area, query))).status, 200);
    assert.equal((await gestion.POST(request({}, area))).status, 403);
    for (const cookie of [ua, dg, ti, estudiante]) {
      assert.equal((await gestion.GET(request(undefined, cookie, query))).status, 403);
      assert.equal((await gestion.POST(request({}, cookie, query))).status, 403);
    }
  }
  const sesionUA = (await auth.GET(request(undefined, ua, "?session=1"))).status;
  assert.equal(sesionUA, 200);
  let res = await gestion.POST(new NextRequest(origin + "/api/demo", { method:"POST", headers:{ origin:"https://otro.example", cookie:ua, "content-type":"application/json" }, body:"{}" }));
  assert.equal(res.status, 403, "origen cruzado");

  // Visibilidad por rol
  const vistaUA = await leer(ua);
  assert.equal(vistaUA.datos.auditoria.length, 0, "Unidad Académica no lee auditoría");
  assert.ok(vistaUA.datos.cuentas.every(c => c.rol === "teacher"), "Unidad Académica solo recibe docentes");
  assert.ok(vistaUA.datos.expedientes.every(x => x.ruta.includes("academic")));
  const vistaTI = await leer(ti);
  assert.equal(vistaTI.datos.expedientes.length, 0, "TIC no recibe expedientes académicos");
  assert.equal(vistaTI.datos.cuentas.length, 8);

  // Permisos cruzados
  await operar(ua, { accion:"estadoCuenta", id:"77777777", activo:false }, 403);
  await operar(dg, { accion:"horario", programa:"Construcción Civil", ciclo:"II", unidad:"x", docenteId:"87654321", dia:"Lunes", inicio:"08:00", fin:"09:00", ambiente:"A" }, 403);
  await operar(ti, { accion:"atender", id:"EXP-UA01", decision:"aceptar", respuesta:"ok" }, 403);
  await operar(ti, { accion:"exportar", tipo:"reporte" }, 403);
  await operar(ua, { accion:"exportar", tipo:"respaldo" }, 403);
  await operar(ua, { accion:"desconocida" }, 403);
  res = await gestion.GET(request(undefined, ua, "?respaldo=1"));
  assert.equal(res.status, 403, "solo TIC exporta respaldo");

  // Unidad Académica: currículo, carga y programación
  const P = "Arquitectura de Plataformas y Servicios de TI";
  await operar(ua, { accion:"version", programa:P, plan:"Plan 2024", desde:2024, hasta:2029, referencia:"", estado:"Aprobado" }, 400);
  await operar(ua, { accion:"version", programa:P, plan:"Plan 2024", desde:2030, hasta:2029, referencia:"", estado:"En preparación" }, 400);
  await operar(ua, { accion:"version", programa:P, plan:"Plan 2024", desde:2024, hasta:2029, referencia:"RD-001", estado:"Aprobado" });
  await operar(ua, { accion:"version", programa:P, plan:"plan 2024", desde:2024, hasta:2029, referencia:"", estado:"En preparación" }, 400);
  await operar(ua, { accion:"unidad", programa:P, ciclo:"IV", unidad:"Desarrollo de aplicaciones", codigo:"DA04", teoria:2, practica:4, creditos:4 });
  await operar(ua, { accion:"unidad", programa:P, ciclo:"IV", unidad:"Base de datos inexistente", codigo:"X1", teoria:2, practica:2, creditos:3 }, 400);
  await operar(ua, { accion:"unidad", programa:P, ciclo:"II", unidad:"Ofimática", codigo:"da04", teoria:1, practica:1, creditos:2 }, 400);
  await operar(ua, { accion:"unidad", programa:P, ciclo:"II", unidad:"Ofimática", codigo:"OF02", teoria:0, practica:0, creditos:2 }, 400);
  await operar(ua, { accion:"carga", programa:P, ciclo:"IV", unidad:"Desarrollo de aplicaciones", docenteId:"87654321", teoria:2, practica:4 });
  await operar(ua, { accion:"carga", programa:P, ciclo:"IV", unidad:"Desarrollo de aplicaciones", docenteId:"87654321", teoria:2, practica:4 }, 400);
  await operar(ua, { accion:"carga", programa:P, ciclo:"IV", unidad:"Programación distribuida", docenteId:"55555555", teoria:2, practica:2 }, 400);
  const horario = { accion:"horario", programa:P, ciclo:"IV", unidad:"Desarrollo de aplicaciones", docenteId:"87654321", dia:"Lunes", inicio:"08:00", fin:"10:00", ambiente:"Laboratorio 1" };
  await operar(ua, { ...horario, ciclo:"III", unidad:"Base de datos" }, 400);
  await operar(ua, { ...horario, inicio:"10:00", fin:"08:00" }, 400);
  await operar(ua, horario);
  await operar(ua, { ...horario, inicio:"09:00", fin:"11:00", ambiente:"Laboratorio 2" }, 400);
  let datos = (await operar(ua, { ...horario, dia:"Martes" })).datos;
  assert.equal(datos.horarios.filter(h => h.estado === "Borrador").length, 2);
  await operar(ua, { accion:"quitarHorario", id:datos.horarios[1].id });
  datos = (await operar(ua, { accion:"publicarHorarios" })).datos;
  assert.ok(datos.horarios.every(h => h.estado === "Publicado"));
  await operar(ua, { accion:"quitarHorario", id:datos.horarios[0].id }, 400);
  await operar(ua, { accion:"publicarHorarios" }, 400);

  // Revisión docente
  await operar(ua, { accion:"responderObservacion", id:"OBS-01", respuesta:"Se reprogramó el laboratorio." });
  await operar(ua, { accion:"revisarDocumento", documento:"Título profesional", estado:"Conforme", motivo:"Documento legible." });
  await operar(ua, { accion:"revisarDocumento", documento:"Documento ajeno", estado:"Conforme", motivo:"x" }, 400);
  datos = (await operar(ua, { accion:"revisarRectificacion", id:"REC-01", estado:"Aprobado", respuesta:"Sustento verificado." })).datos;
  assert.equal(datos.docente.especialidad, "Ingeniería de sistemas");
  await operar(ua, { accion:"revisarRectificacion", id:"REC-01", estado:"Rechazado", respuesta:"x" }, 400);
  await operar(ua, { accion:"admision", fechas:"Marzo 2027", instrucciones:"Presentar ficha impresa.", abierta:false });
  await operar(ua, { accion:"comunicado", titulo:"Inicio de clases", destinatarios:"Docentes", texto:"Clases desde agosto." });
  await operar(ua, { accion:"comunicado", titulo:"X", destinatarios:"Público", texto:"Y" }, 400);

  // Expedientes: ruta, plazo y referencia de Dirección
  await operar(ua, { accion:"atender", id:"EXP-DG01", decision:"aceptar", respuesta:"ok" }, 400);
  await operar(ua, { accion:"atender", id:"EXP-UA01", decision:"observar", respuesta:"Falta oferta", plazo:"2026-11-01" }, 400);
  datos = (await operar(ua, { accion:"atender", id:"EXP-UA02", decision:"aceptar", respuesta:"Equivalencia conforme." })).datos;
  assert.equal(reglas.etapaActual(datos.expedientes.find(x => x.id === "EXP-UA02")), "director");
  datos = (await operar(ua, { accion:"atender", id:"EXP-UA01", decision:"observar", respuesta:"Adjunte constancia.", plazo:"2026-11-30" })).datos;
  assert.equal(datos.expedientes.find(x => x.id === "EXP-UA01").estado, "Observado");
  await operar(dg, { accion:"atender", id:"EXP-UA02", decision:"aceptar", respuesta:"Autorizado" }, 400);
  datos = (await operar(dg, { accion:"atender", id:"EXP-UA02", decision:"aceptar", respuesta:"Autorizado", referencia:"RD-145-2026" })).datos;
  assert.equal(reglas.etapaActual(datos.expedientes.find(x => x.id === "EXP-UA02")), "secretary");
  datos = (await operar(dg, { accion:"atender", id:"EXP-DG02", decision:"rechazar", respuesta:"No procede." })).datos;
  assert.equal(datos.expedientes.find(x => x.id === "EXP-DG02").estado, "Rechazado");
  assert.ok(datos.expedientes.every(x => x.ruta.includes("director")), "Dirección solo ve su ruta");
  const seguimiento = (await leer(dg)).seguimiento;
  assert.ok(seguimiento.unidades.length > 0 && seguimiento.unidades.every(u => typeof u.sesiones === "number"));

  // Mismo expediente, distintas sesiones y formatos de escritura.
  const academico = cargar("app/api/demo-academico/route");
  const secretaria = await login("11111111", "Contr@26");
  const profesor = await login("87654321", "Docente9!");
  async function portal(cookie) {
    return (await academico.GET(request(undefined, cookie))).json();
  }
  async function escribir(cookie, operacion, archivo=false) {
    const body = new FormData();
    body.set("operacion", JSON.stringify(operacion));
    body.set("version", String((await portal(cookie)).version));
    if (archivo) body.append("archivo", new File(["%PDF-1.4\n"], "sustento.pdf", {type:"application/pdf"}));
    const r = await academico.POST(new NextRequest(origin+"/api/demo-academico", {method:"POST", headers:{cookie,origin}, body}));
    const datos = await r.json();
    assert.equal(r.status, 200, datos.error);
    return datos;
  }
  async function aceptarSecretaria(id) {
    const query = "?rol=secretary";
    const {version} = await (await gestion.GET(request(undefined, secretaria, query))).json();
    const body = new FormData();
    for (const [k,v] of Object.entries({id,version,accion:"Aceptar",referencia:"Verificado"})) body.set(k,v);
    const r = await gestion.POST(new NextRequest(origin+"/api/demo-gestion"+query,{method:"POST",headers:{origin,cookie:secretaria},body}));
    assert.equal(r.status,200,await r.text());
  }
  const publica = await gestion.GET(request(undefined, "", "?convocatoria=1"));
  assert.deepEqual(await publica.json(),{fechas:"Marzo 2027",instrucciones:"Presentar ficha impresa.",abierta:false});
  const {observaciones:[obs]} = await escribir(profesor,{accion:"observacion",texto:"Revisar disponibilidad"});
  await operar(ua,{accion:"responderObservacion",id:obs.id,respuesta:"Horario revisado"});
  assert.equal((await portal(profesor)).observaciones[0].respuesta,"Horario revisado");
  const [documental] = (await escribir(profesor,{accion:"solicitud",tipo:"Actualización documental",asunto:"Constancia",detalle:"Curso de formación",periodo:"2026-II"},true)).casos;
  assert.ok((await leer(ua)).datos.expedientes.some(x=>x.id===documental.id && x.docente));
  await operar(ua,{accion:"atender",id:documental.id,decision:"aceptar",respuesta:"Documento revisado"});
  assert.equal((await portal(profesor)).casos[0].estado,"Aceptado");
  const solicitud = {accion:"solicitud",tipo:"Convalidación",asunto:"Estudios previos",detalle:"Evaluación de sílabo",periodo:"2026-II"};
  const [caso] = (await escribir(estudiante, solicitud, true)).casos;
  await aceptarSecretaria(caso.id);
  const doc = "?archivo="+caso.documentos[0].id;
  assert.equal((await gestion.GET(request(undefined,ua,doc))).status,200);
  assert.equal((await gestion.GET(request(undefined,dg,doc))).status,404);
  const atencion = {accion:"atender",id:caso.id,decision:"aceptar",respuesta:"Conforme"};
  await operar(ua,{...atencion,decision:"observar",plazo:"2027-02-30"},400);
  await operar(ua,{...atencion,decision:"observar",plazo:"2027-01-10"});
  const anterior = (await leer(ua)).datos.version;
  await escribir(estudiante,{accion:"subsanar",id:caso.id,texto:"Sílabo corregido"},true);
  await operar(ua,atencion,409,anterior);
  await operar(ua,atencion);
  assert.equal((await gestion.GET(request(undefined,ua,doc))).status,404);
  await operar(dg,atencion,400);
  await operar(dg,{...atencion,referencia:"RD-23"});
  await aceptarSecretaria(caso.id);
  const finalizado = (await portal(estudiante)).casos.find(c=>c.id===caso.id);
  assert.equal(finalizado.estado,"Aceptado");
  assert.equal(finalizado.decisiones.at(-1).referencia,"RD-23");
  const [revision] = (await escribir(estudiante,{...solicitud,tipo:"revision"})).casos;
  const bandeja = await portal(profesor);
  assert.ok(bandeja.casos.some(c=>c.id===revision.id));
  assert.ok(bandeja.programacion.horarios.every(h=>h.estado==="Publicado" && h.docenteId==="87654321"));
  assert.ok(bandeja.programacion.comunicados.some(c=>c.titulo==="Inicio de clases"));
  assert.ok(!(await portal(estudiante)).programacion.comunicados.some(c=>c.titulo==="Inicio de clases"));
  await escribir(profesor,{accion:"resolver",id:revision.id,decision:"Derivar",texto:"Solicito evaluación"});
  await operar(ua,{...atencion,id:revision.id});
  assert.equal((await portal(estudiante)).casos[0].estado,"Aceptado");
  console.log("OK · Convalidación, adjuntos por etapa, subsanación, resolución y revisión de nota");
  // Administrador / TIC: cuentas, estados y restablecimiento
  await operar(ti, { accion:"cuenta", id:"1234", nombre:"X", rol:"cash" }, 400);
  await operar(ti, { accion:"cuenta", id:"88888888", nombre:"Tesorería 2", rol:"cash" });
  await operar(ti, { accion:"cuenta", id:"88888888", nombre:"Duplicado", rol:"cash" }, 400);
  await operar(ti, { accion:"cuenta", id:"70000002", nombre:"Sin ingreso", rol:"student" }, 400);
  datos = (await operar(ti, { accion:"cuenta", id:"70000001", nombre:"Otro nombre", rol:"student" })).datos;
  assert.equal(datos.cuentas.find(c => c.id === "70000001").nombre, "Carlos Ñaupari Rojas", "usa el nombre del ingresante");
  await operar(ti, { accion:"editarCuenta", id:"88888888", nombre:"Tesorería 2", rol:"admin" });
  await operar(ti, { accion:"editarCuenta", id:"55555555", nombre:"UNIDAD ACADÉMICA", rol:"admin" }, 400);
  await operar(ti, { accion:"editarCuenta", id:"12345678", nombre:"VALERIA", rol:"cash" }, 400);
  await operar(ti, { accion:"estadoCuenta", id:"44444444", activo:false }, 400);
  await operar(ti, { accion:"estadoCuenta", id:"55555555", activo:false });
  await leer(ua, 401);
  await login("55555555", "Unidad2026!", 401);
  await operar(ti, { accion:"estadoCuenta", id:"55555555", activo:true });
  const ua2 = await login("55555555", "Unidad2026!");
  assert.ok(ua2);
  const cambio = await auth.POST(request({ action:"changePassword", current:"Direccion26!", password:"Nueva2026!", confirm:"Nueva2026!" }, dg));
  assert.equal(cambio.status, 200);
  const restablecido = await operar(ti, { accion:"restablecer", id:"77777777" });
  assert.ok(!JSON.stringify(restablecido).includes("Direccion26!"), "no expone contraseñas");
  await login("77777777", "Nueva2026!", 401);
  await login("77777777", "Direccion26!");
  const sinLogin = await operar(ti, { accion:"restablecer", id:"88888888" });
  assert.match(sinLogin.aviso, /no tiene acceso/);

  // Configuración, perfil, auditoría y respaldo
  await operar(ti, { accion:"sigaest", url:"http://inseguro.example" }, 400);
  await operar(ti, { accion:"sigaest", url:"https://aula.example.edu.pe" });
  await operar(ti, { accion:"configuracion", institucion:"IESTP Pampas–Tayacaja" });
  await operar(ti, { accion:"perfil", correo:"tic@example.edu.pe", telefono:"912345678" });
  await operar(ti, { accion:"perfil", correo:"no-es-correo", telefono:"" }, 400);
  datos = (await operar(ti, { accion:"exportar", tipo:"auditoria" })).datos;
  assert.ok(datos.auditoria.some(e => e.accion === "Desactivó 55555555"));
  assert.ok(datos.auditoria.length <= 250);
  res = await gestion.GET(request(undefined, ti, "?respaldo=1"));
  assert.equal(res.status, 200);
  const copia = await res.text();
  assert.ok(!/password|passwordHash|salt|session|tic@example/i.test(copia), "respaldo sin secretos ni datos de perfil");

  // Concurrencia y tamaño
  const v = (await leer(ti)).datos.version;
  await operar(ti, { accion:"configuracion", institucion:"A" }, 200, v);
  await operar(ti, { accion:"configuracion", institucion:"B" }, 409, v);
  res = await gestion.POST(request({ version:0, operacion:{ accion:"perfil", correo:"x".repeat(40000), telefono:"" } }, ti, "", { "content-length":"40000" }));
  assert.equal(res.status, 413);

  // Producción
  process.env.NODE_ENV = "production";
  assert.equal((await gestion.GET(request(undefined, ti))).status, 404);
  process.env.NODE_ENV = "development";

  // Estructura: rutas ligeras, CSS separado y sin localStorage
  const raiz = path.resolve(__dirname, "..");
  for (const [ruta, feature] of [["unidad-academica","unidad-academica/UnidadAcademica"],["direccion-general","direccion-general/DireccionGeneral"],["administrador","administrador/Administrador"]]) {
    const page = fs.readFileSync(path.join(raiz, "src/app", ruta, "page.tsx"), "utf8");
    assert.ok(page.includes("requirePortal(") && page.includes("@/features/" + feature), "Ruta " + ruta);
  }
  const archivos = ["features/gestion","features/unidad-academica","features/direccion-general","features/administrador"].flatMap(d => fs.readdirSync(path.join(raiz, "src", d)).map(f => path.join(raiz, "src", d, f)));
  for (const f of archivos.filter(x => x.endsWith(".tsx"))) {
    const s = fs.readFileSync(f, "utf8");
    assert.ok(!/localStorage|sessionStorage|style=\{\{|<style/.test(s), "Sin almacenamiento web ni CSS en TSX: " + f);
  }
  console.log("OK · Gestión institucional: permisos, visibilidad, currículo, carga, horarios, expedientes, cuentas, auditoría y respaldo");
})().catch(error => { console.error(error); process.exit(1); });
