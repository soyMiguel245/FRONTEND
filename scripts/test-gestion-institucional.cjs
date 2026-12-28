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
  const estudiante = await login("12345678", "Contr@26");
  await leer(estudiante, 403);
  const ua = await login("55555555", "Contr@26");
  const dg = await login("77777777", "Contr@26");
  const ti = await login("44444444", "Contr@26");
  // Ambas interfaces conviven en /api/demo-gestion. El selector no concede permisos.
  for (const [rol, id, nombre] of [
    ["secretary","11111111","SECRETARÍA ACADÉMICA"],
    ["cash","22222222","RESPONSABLE DE CAJA"],
    ["well","33333333","BIENESTAR ESTUDIANTIL"],
  ]) {
    const area = await login(id, "Contr@26");
    const query = "?rol=" + rol;
    await leer(area, 403);
    const areaResponse=await gestion.GET(request(undefined, area, query));
    assert.equal(areaResponse.status, 200);
    const areaData=await areaResponse.json();
    assert.equal(areaData.identidad.nombre,nombre);
    assert.equal(areaData.identidad.documento,id);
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
  assert.equal(vistaUA.identidad.nombre,"UNIDAD ACADÉMICA");
  assert.equal(vistaUA.identidad.documento,"55555555");
  assert.equal(vistaUA.datos.auditoria.length, 0, "Unidad Académica no lee auditoría");
  assert.ok(vistaUA.datos.cuentas.every(c => c.rol === "teacher"), "Unidad Académica solo recibe docentes");
  assert.ok(vistaUA.datos.expedientes.every(x => x.ruta.includes("academic")));
  const vistaDG=await leer(dg);
  assert.equal(vistaDG.identidad.nombre,"DIRECCIÓN GENERAL");
  assert.equal(vistaDG.identidad.documento,"77777777");
  const vistaTI = await leer(ti);
  assert.equal(vistaTI.identidad.nombre,"ADMINISTRACIÓN TIC");
  assert.equal(vistaTI.identidad.documento,"44444444");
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
  const observada=datos.expedientes.find(x=>x.id==="EXP-UA01").decisiones.at(-1);
  assert.equal(observada.decision,"observar");
  assert.equal(observada.plazo,"2026-11-30");
  assert.equal(datos.expedientes.find(x => x.id === "EXP-UA01").estado, "Observado");
  await operar(dg, { accion:"atender", id:"EXP-UA02", decision:"aceptar", respuesta:"Autorizado" }, 400);
  datos = (await operar(dg, { accion:"atender", id:"EXP-UA02", decision:"aceptar", respuesta:"Autorizado", referencia:"RD-145-2026" })).datos;
  assert.equal(reglas.etapaActual(datos.expedientes.find(x => x.id === "EXP-UA02")), "secretary");
  assert.equal(datos.expedientes.find(x=>x.id==="EXP-UA02").decisiones.at(-1).decision,"aceptar");
  datos = (await operar(dg, { accion:"atender", id:"EXP-DG02", decision:"rechazar", respuesta:"No procede." })).datos;
  assert.equal(datos.expedientes.find(x => x.id === "EXP-DG02").estado, "Rechazado");
  assert.ok(datos.expedientes.every(x => x.ruta.includes("director")), "Dirección solo ve su ruta");
  const seguimiento = (await leer(dg)).seguimiento;
  assert.ok(seguimiento.unidades.length > 0 && seguimiento.unidades.every(u => typeof u.sesiones === "number"));

  // Mismo expediente, distintas sesiones y formatos de escritura.
  const academico = cargar("app/api/demo-academico/route");
  const secretaria = await login("11111111", "Contr@26");
  const profesor = await login("87654321", "Contr@26");
  async function portal(cookie) {
    return (await academico.GET(request(undefined, cookie))).json();
  }
  async function escribir(cookie, operacion, archivo=false, esperado=200) {
    const body = new FormData();
    body.set("operacion", JSON.stringify(operacion));
    body.set("version", String((await portal(cookie)).version));
    if (archivo) body.append("archivo", new File(["%PDF-1.4\n"], "sustento.pdf", {type:"application/pdf"}));
    const r = await academico.POST(new NextRequest(origin+"/api/demo-academico", {method:"POST", headers:{cookie,origin}, body}));
    const datos = await r.json();
    assert.equal(r.status, esperado, datos.error);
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
  for(const sesion of [ua,dg]){
    const historial=(await leer(sesion)).datos.expedientes.find(x=>x.id===caso.id);
    assert.equal(historial.estado,"Aceptado");
    assert.ok(historial.decisiones.length>0 && !historial.documentos);
  }
  const [segunda]=(await escribir(estudiante,{...solicitud,tipo:"revision"})).casos;
  await escribir(profesor,{accion:"resolver",id:segunda.id,decision:"Mantener nota",texto:"Rúbrica revisada"});
  assert.match((await portal(estudiante)).casos[0].respuesta,/Se mantiene la nota/);
  const [revision] = (await escribir(estudiante,{...solicitud,tipo:"revision"})).casos;
  const bandeja = await portal(profesor);
  assert.ok(bandeja.casos.some(c=>c.id===revision.id));
  assert.ok(bandeja.programacion.horarios.every(h=>h.estado==="Publicado" && h.docenteId==="87654321"));
  assert.ok(bandeja.programacion.comunicados.some(c=>c.titulo==="Inicio de clases"));
  assert.ok(!(await portal(estudiante)).programacion.comunicados.some(c=>c.titulo==="Inicio de clases"));
  const {avisosPortal}=cargar("lib/avisos");
  const comunicado=bandeja.programacion.comunicados.find(c=>c.titulo==="Inicio de clases");
  await escribir(estudiante,{accion:"lectura",ids:[comunicado.id]},false,400);
  assert.ok((await escribir(profesor,{accion:"lectura",ids:[comunicado.id]})).leidos.includes(comunicado.id));
  await escribir(profesor,{accion:"resolver",id:revision.id,decision:"Derivar",texto:"Solicito evaluación"});
  await operar(ua,{...atencion,id:revision.id});
  assert.equal((await portal(estudiante)).casos[0].estado,"Aceptado");
  console.log("OK · Convalidación, adjuntos por etapa, subsanación, resolución y revisión de nota");
  const caja = await login("22222222","Contr@26");
  const bienestar = await login("33333333","Contr@26");
  async function atenderArea(rol,cookie,id,accion,campos={},status=200){
    const query="?rol="+rol;
    const {version}=await (await gestion.GET(request(undefined,cookie,query))).json();
    const body=new FormData();
    for(const [k,v] of Object.entries({version,id,accion,referencia:"Revisión de prueba",...campos})) body.set(k,v);
    const respuesta=await gestion.POST(new NextRequest(origin+"/api/demo-gestion"+query,{method:"POST",headers:{origin,cookie},body}));
    assert.equal(respuesta.status,status,await respuesta.text());
  }
  const {catalogoTramites}=cargar("data/demo/tramites");
  for(const {nombre,ruta} of catalogoTramites){
    if(["Matrícula extemporánea","Apoyo económico","Convalidación"].includes(nombre)) continue;
    const [inicio]=(await escribir(estudiante,{...solicitud,tipo:nombre,asunto:nombre},true)).casos;
    const id=inicio.id;
    const consultarCaso=async()=> (await portal(estudiante)).casos.find(x=>x.id===id);
    for(const area of ruta){
      const actual=await consultarCaso();
      assert.equal(actual.area,area,nombre);
      assert.equal(actual.estado,"En evaluación",nombre);
      if(area==="Secretaría Académica") await aceptarSecretaria(id);
      else if(area==="Caja"){
        if(nombre==="Constancia de notas"){
          const archivo="?rol=cash&archivo="+inicio.documentos[0].id;
          const descargar=async()=>gestion.GET(request(undefined,caja,archivo));
          assert.equal((await descargar()).status,200);
          await atenderArea("cash",caja,id,"Observar",{plazo:"2026-11-18"},400);
          await atenderArea("cash",caja,id,"Observar",{plazo:hoy,referencia:"Voucher ilegible"});
          assert.equal((await consultarCaso()).estado,"Observado");
          const aviso=avisosPortal(await portal(estudiante),"student").find(a=>a.id.startsWith("caso:"+id+":"));
          assert.match(aviso.texto,/Voucher ilegible/);
          assert.ok((await escribir(estudiante,{accion:"lectura",ids:[aviso.id]})).leidos.includes(aviso.id));
          await atenderArea("cash",caja,id,"Aceptar",{recibo:id,monto:"10"},400);
          await escribir(estudiante,{accion:"subsanar",id,texto:"Voucher legible"},true);
          const corregido=await consultarCaso();
          assert.equal(corregido.documentos.length,2);
          assert.equal(corregido.area,"Caja");
          assert.equal(corregido.plazo,undefined);
          assert.ok(corregido.historial.some(h=>h.texto.includes("Voucher ilegible") && h.texto.includes(hoy)));
          await atenderArea("cash",caja,id,"Aceptar",{recibo:id,monto:"10"});
          assert.equal((await descargar()).status,404);
          const actualizado=await portal(estudiante);
          const nuevo=avisosPortal(actualizado,"student").find(a=>a.id.startsWith("caso:"+id+":"));
          assert.match(nuevo.texto,/Pago verificado/);
          assert.ok(!actualizado.leidos.includes(nuevo.id));
        }else await atenderArea("cash",caja,id,"Aceptar",nombre==="Consulta de pagos"?{}:{recibo:id,monto:"10"});
      }else if(area==="Bienestar Estudiantil") await atenderArea("well",bienestar,id,"Aceptar");
      else if(area==="Docente") await escribir(profesor,{accion:"resolver",id,decision:"Derivar",texto:"Evaluación de práctica",horas:10});
      else {
        assert.ok(["Unidad Académica","Dirección General"].includes(area));
        await operar(area==="Unidad Académica"?ua:dg,{...atencion,id,referencia:"Referencia de prueba"});
      }
    }
    assert.equal((await consultarCaso()).estado,"Aceptado",nombre);
    if(["Constancia de notas","Certificado de estudios","Certificado modular","Constancia de idiomas",
      "Constancia de no adeudo","Reserva de matrícula","Licencia de estudios","Reincorporación",
      "Retiro voluntario","Traslado interno","Traslado externo","Prácticas preprofesionales (EFSRT)","Titulación"].includes(nombre)){
      const pdf=new File(["%PDF-1.4\n% Documento de prueba\n%%EOF"],"respuesta.pdf",{type:"application/pdf"});
      const entrega={entrega:pdf,referencia:"SAL-"+id};
      await atenderArea("cash",caja,id,"Entregar PDF",entrega,403);
      await atenderArea("secretary",secretaria,id,"Entregar PDF",{...entrega,entrega:new File(["incorrecto"],"x.pdf",{type:"application/pdf"})},400);
      await atenderArea("secretary",secretaria,id,"Entregar PDF",entrega);
      await atenderArea("secretary",secretaria,id,"Entregar PDF",entrega,400);
      const archivo="?archivo="+(await consultarCaso()).entrega.id;
      const descarga=await academico.GET(request(undefined,estudiante,archivo));
      assert.equal(descarga.status,200);
      assert.equal(await descarga.text(),await pdf.text());
      assert.equal((await academico.GET(request(undefined,profesor,archivo))).status,404);
      assert.equal((await gestion.GET(request(undefined,caja,"?rol=cash&"+archivo.slice(1)))).status,404);
    }
  }
  console.log("OK · 18 rutas de catálogo, subsanación P8 y revocación de acceso de Caja al adjunto");
  const accesoMenu={accion:"menus",rol:"teacher",seleccion:["inicio"]};
  await operar(ua,accesoMenu,403);
  await operar(ti,{...accesoMenu,seleccion:[]},400);
  await operar(ti,{...accesoMenu,seleccion:["notas","notas"]},400);
  await operar(ti,{...accesoMenu,seleccion:["usuarios"]},400);
  await operar(ti,{...accesoMenu,persona:"88888887"},400);
  await operar(ti,{...accesoMenu,rol:"admin"},400);
  await operar(ti,accesoMenu);
  const permitidos=async cookie=>(await (await auth.GET(request(undefined,cookie,"?session=1"))).json()).menus;
  assert.deepEqual(await permitidos(profesor),["inicio"]);
  assert.equal(await permitidos(estudiante),null);
  await escribir(profesor,{accion:"contacto",correo:"docente@example.com",celular:"999999999"},false,403);
  await operar(ti,{...accesoMenu,persona:"87654321",seleccion:["perfil"]});
  assert.deepEqual(await permitidos(profesor),["perfil"]);
  assert.equal((await leer(ua)).datos.menus,undefined);
  await escribir(profesor,{accion:"contacto",correo:"docente@example.com",celular:"999999999"});
  await operar(ti,{...accesoMenu,rol:"cash",seleccion:["home"]});
  await atenderArea("cash",caja,"R","Ingreso",{importe:"1",fecha:hoy,concepto:"Prueba"},403);
  await operar(ti,{...accesoMenu,rol:"academic"});
  await operar(ua,{accion:"admision",fechas:"2027",instrucciones:"Información",abierta:false},403);
  assert.ok((await leer(ti)).datos.auditoria.some(a=>a.accion.includes("Configuró menús")));
  const {opcionesMenu}=cargar("config/menus");
  for(const rol of ["academic","cash","teacher"]) await operar(ti,{...accesoMenu,rol,seleccion:opcionesMenu(rol).map(m=>m.key)});
  assert.deepEqual(await permitidos(profesor),["perfil"]);
  await operar(ti,{accion:"heredarMenus",persona:"87654321"});
  assert.ok((await permitidos(profesor)).includes("asistencia"));
  console.log("OK · P32 restricciones por rol, excepción individual, sesión, escritura y auditoría");
  const periodoNuevo={nombre:"2026-II",inicio:"2026-07-01",fin:"2026-12-31",
    admisionInicio:"2026-03-01",admisionFin:"2026-04-01",matriculaInicio:"2026-07-01",matriculaFin:"2026-07-10",
    extraInicio:"2026-07-11",extraFin:"2026-07-15",cierre:"2026-12-20",sinClases:["2026-11-19"]};
  const guardarPeriodo=(valor,status=200,id)=>operar(ti,{accion:"periodo",valor,id},status);
  await operar(ua,{accion:"periodo",valor:periodoNuevo},403);
  await guardarPeriodo({...periodoNuevo,fin:"2026-11-31"},400);
  await guardarPeriodo({...periodoNuevo,extraInicio:periodoNuevo.matriculaFin},400);
  await guardarPeriodo({...periodoNuevo,sinClases:["2027-01-01"]},400);
  const calendario=(await guardarPeriodo(periodoNuevo)).datos.periodos[0];
  await guardarPeriodo({...periodoNuevo,nombre:" 2026-ii "},400);
  await guardarPeriodo({...periodoNuevo,nombre:"2027-I",inicio:"2026-12-31",fin:"2027-07-01",cierre:"2027-06-01",sinClases:[]},400);
  await guardarPeriodo({...periodoNuevo,cierre:"2026-12-21"},200,calendario.id);
  await operar(ti,{accion:"activarPeriodo",id:calendario.id});
  await operar(ti,{accion:"activarPeriodo",id:calendario.id},400);
  const publicaP5=await (await gestion.GET(request(undefined,"","?convocatoria=1"))).json();
  assert.equal(publicaP5.abierta,false);
  assert.equal((await portal(estudiante)).matricula.calendario.fin,"2026-07-10");
  assert.equal((await portal(profesor)).asignaciones[0].cierre,"2026-12-21");
  const feriado=await escribir(profesor,{accion:"asistencia",fecha:hoy,cargaId:"CA-26B-DA",marcas:{}},false,400);
  assert.match(feriado.error,/día sin clases/);
  console.log("OK · P5 calendario, conflictos, activación, admisión, matrícula, notas y días sin clases");
  // Administrador / TIC: cuentas, estados y restablecimiento
  const pendiente = await operar(ti,{accion:"cuenta",id:"70000009",nombre:"Docente de prueba",rol:"teacher"});
  assert.equal(reglas.cuentaConAcceso(pendiente.datos.cuentas.find(c=>c.id==="70000009")),false);
  await operar(ua,{...horario,docenteId:"70000009",dia:"Martes"},400);
  await operar(ti, { accion:"cuenta", id:"1234", nombre:"X", rol:"cash" }, 400);
  await operar(ti, { accion:"cuenta", id:"88888888", nombre:"Tesorería 2", rol:"cash" });
  await operar(ti, { accion:"cuenta", id:"88888888", nombre:"Duplicado", rol:"cash" }, 400);
  await operar(ti, { accion:"cuenta", id:"70000002", nombre:"Sin ingreso", rol:"student" }, 400);
  datos = (await operar(ti, { accion:"cuenta", id:"70000001", nombre:"Otro nombre", rol:"student" })).datos;
  const alta={dni:"70345678",nombre:"Ingresante demo",programa:"Electricidad Industrial",nacimiento:"2005-10-10"};
  await atenderArea("secretary",secretaria,"","Registrar ingresante",alta,400);
  await atenderArea("secretary",secretaria,"","Registrar ingresante",{...alta,institucional:"alta@example.invalid"});
  await operar(ua,{accion:"padron"},403);
  const lote=await operar(ti,{accion:"padron"});
  assert.ok(lote.datos.cuentas.some(c=>c.id===alta.dni && c.origen==="directorio"));
  await operar(ti,{accion:"padron"},400);
  assert.equal(datos.cuentas.find(c => c.id === "70000001").nombre, "Carlos Ñaupari Rojas", "usa el nombre del ingresante");
  await operar(ti, { accion:"editarCuenta", id:"88888888", nombre:"Tesorería 2", rol:"admin" });
  await operar(ti, { accion:"editarCuenta", id:"55555555", nombre:"UNIDAD ACADÉMICA", rol:"admin" }, 400);
  await operar(ti, { accion:"editarCuenta", id:"12345678", nombre:"VALERIA", rol:"cash" }, 400);
  await operar(ti, { accion:"estadoCuenta", id:"44444444", activo:false }, 400);
  await operar(ti, { accion:"estadoCuenta", id:"55555555", activo:false });
  await leer(ua, 401);
  await login("55555555", "Contr@26", 401);
  await operar(ti, { accion:"estadoCuenta", id:"55555555", activo:true });
  const ua2 = await login("55555555", "Contr@26");
  assert.ok(ua2);
  await operar(ti,{accion:"revocar",id:"55555555"});
  await leer(ua2,401);
  await operar(ti,{accion:"desbloquear",id:"55555555"});
  await operar(ti,{accion:"revocar",id:"44444444"},400);
  const cambio = await auth.POST(request({ action:"changePassword", current:"Contr@26", password:"Nueva2026!", confirm:"Nueva2026!" }, dg));
  assert.equal(cambio.status, 200);
  const restablecido = await operar(ti, { accion:"restablecer", id:"77777777" });
  assert.ok(!JSON.stringify(restablecido).includes("Contr@26"), "no expone contraseñas");
  await login("77777777", "Nueva2026!", 401);
  await login("77777777", "Contr@26");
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
  res = await gestion.POST(request({ version:0, operacion:{ accion:"perfil", correo:"x".repeat(40000), telefono:"" } }, ti));
  assert.equal(res.status, 413, "el límite se aplica aunque falte Content-Length");

  const integral="?respaldo=integral";
  const portalRespaldo=[...(globalThis.campusCuentas??new Map())].find(([clave])=>clave.startsWith("student:")&&clave.endsWith(":true"));
  assert.ok(portalRespaldo,"el portal demo existe antes del respaldo integral");
  const [clavePortal,cuentaPortal]=portalRespaldo;
  cuentaPortal.datos.sessionToken="test-token-not-for-export";
  res=await gestion.GET(request(undefined,ti,integral));
  assert.equal(res.status,400,"rechaza credenciales en el estado del portal");
  assert.ok(!(await res.text()).includes("test-token-not-for-export"),"no devuelve el valor secreto");
  delete cuentaPortal.datos.sessionToken;
  assert.equal((await gestion.GET(request(undefined,estudiante,integral))).status,403);
  const archivoPrueba=new File(["%PDF-test\n%%EOF"],"sustento.pdf",{type:"application/pdf"});
  cuentaPortal.archivos.set("adjunto-respaldo-prueba",archivoPrueba);
  const respuestaRespaldo=await gestion.GET(request(undefined,ti,integral));
  assert.equal(respuestaRespaldo.status,200,await respuestaRespaldo.clone().text());
  const respaldo=await respuestaRespaldo.json();
  assert.equal(respaldo.formato,"MiCAMPUS-V9-1");
  assert.equal(respaldo.cifrado,"AES-256-GCM");
  assert.ok(!JSON.stringify(respaldo).includes("sustento.pdf"),"el contenido integral queda cifrado");
  const recuperar=(copia,cookie=ti,version=v+1)=>gestion.POST(request({version,copia},cookie,integral));
  assert.equal((await recuperar(respaldo,"")).status,401);
  assert.equal((await recuperar(respaldo,estudiante)).status,403);
  assert.equal((await recuperar(respaldo,ti,v)).status,409);
  assert.equal((await recuperar({...respaldo,sello:"0".repeat(32)})).status,400);
  assert.equal((await recuperar({...respaldo,formato:"MiCAMPUS-V8-1"})).status,400);
  assert.equal((await leer(ti)).datos.configuracion.institucion,"A");
  await operar(ti,{accion:"configuracion",institucion:"Temporal"});
  const versionCopia=(await leer(ti)).datos.version;
  const versionPortalAntes=cuentaPortal.datos.version;
  const versionLibroAntes=globalThis.libroCampus.version;
  cuentaPortal.archivos.delete("adjunto-respaldo-prueba");
  cuentaPortal.datos.version+=10;
  globalThis.libroCampus.version+=10;
  assert.equal((await recuperar(respaldo,ti,versionCopia)).status,200);
  const restaurado=(await leer(ti)).datos;
  assert.equal(restaurado.configuracion.institucion,"A");
  assert.ok(restaurado.version>versionCopia);
  assert.match(restaurado.auditoria[0].accion,/Recuperó/);
  const portalRestaurado=globalThis.campusCuentas.get(clavePortal);
  assert.ok(portalRestaurado.archivos.has("adjunto-respaldo-prueba"),"restaura los adjuntos del portal");
  assert.equal(await portalRestaurado.archivos.get("adjunto-respaldo-prueba").text(),await archivoPrueba.text());
  assert.ok(portalRestaurado.datos.version>versionPortalAntes,"invalida versiones previas del portal");
  assert.ok(globalThis.libroCampus.version>versionLibroAntes,"invalida versiones previas de Caja");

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
