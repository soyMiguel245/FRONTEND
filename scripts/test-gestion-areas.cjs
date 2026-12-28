const assert = require("node:assert/strict");
const cargar = require("./cargar-demo.cjs");
const { NextRequest } = require("next/server");
process.env.NODE_ENV = "development";
const auth = cargar("lib/demo-auth");
const api = cargar("app/api/demo-gestion/route");
const { registrar, consultar } = cargar("lib/gestion");
const { inicial } = cargar("lib/demo-registros");
cargar("lib/academico").fechaLocal = () => "2026-12-17";
const ctx = {
  est: inicial("student"),
  doc: inicial("teacher"),
  libro: { version: 0, movimientos: [] },
};
function enviar(rol, id, accion, version = consultar(rol, ctx).version) {
  const form = new FormData();
  for (const [k, v] of Object.entries({
    id,
    accion,
    version,
    referencia: "Ref " + id,
    importe: "12.50",
    concepto: "Materiales",
    fecha: "2026-11-02",
  }))
    form.set(k, v);
  registrar(rol, ctx, form);
}
async function test() {
  const alta = new FormData();
  for (const [k, v] of Object.entries({
    accion: "Registrar ingresante",
    dni: "10000009",nacimiento:"2004-01-02",institucional:"demo@example.invalid",
    nombre: "Estudiante de prueba",
    programa: "Electricidad Industrial",
    referencia: "ACTA-12",
    version: consultar("secretary", ctx).version,
  }))
    alta.set(k, v);
  assert.throws(() => registrar("cash", ctx, alta));
  registrar("secretary", ctx, alta);
  alta.set("version", consultar("secretary", ctx).version);
  assert.throws(() => registrar("secretary", ctx, alta), /DNI/);
  assert(!consultar("well", ctx).filas.some((f) => f.id === "10000009"));
  const origin = "http://localhost:3093";
  async function leer(rol, token = "") {
    return (
      await api.GET(
        new NextRequest(origin + "/api/demo-gestion?rol=" + rol, {
          headers: { cookie: "micampus_session=" + token },
        }),
      )
    ).status;
  }
  assert.equal(await leer("cash"), 401);
  const areas = ["secretary", "cash", "well"];
  for (const [i, rol] of areas.entries()) {
    const sesion = auth.login(String(i + 1).repeat(8), "Contr@26");
    assert.equal(sesion.role, rol);
    for (const destino of areas)
      assert.equal(
        await leer(destino, sesion.session),
        destino === rol ? 200 : 403,
      );
    auth.logout(sesion.session);
    assert.equal(await leer(rol, sesion.session), 401);
  }
  ctx.est.matricula = {
    seleccion: ["BD04"],
    encuestas: { bienestar: ["Sí", "Sí", "No"] },
    cupon: { codigo: "MAT-1", importe: 120, descuento: 0 },
  };
  ctx.est.recibos.push({
    id: "P1",
    operacion: "OP1",
    cupon: "MAT-1",
    importe: 110,
    documento: { id: "1", nombre: "a.pdf" },
  });
  assert.throws(() => enviar("secretary", "MAT-01", "Confirmar matrícula"));
  enviar("cash","J","Abrir caja");
  assert.throws(()=>enviar("cash","J","Abrir caja"));
  assert.throws(() => enviar("cash", "P1", "Acreditar"));
  ctx.est.recibos[0].importe = 120;
  assert.throws(() => enviar("well", "P1", "Acreditar"));
  enviar("cash", "P1", "Acreditar");
  assert.throws(() => enviar("cash", "P1", "Acreditar"));
  assert.equal(consultar("cash", ctx).saldo, 120);
  enviar("secretary", "MAT-01", "Confirmar matrícula");
  enviar("well", "bienestar", "Registrar revisión");
  ctx.doc.actas.A = {
    estado: "En revisión",
    notas: { a: { ue1: "13", ue2: "15", final: "14" } },
    historial: [],
  };
  enviar("secretary", "A", "Publicar");
  assert.throws(() => enviar("secretary", "A", "Observar"));
  assert.throws(() => enviar("cash", "R", "Ingreso", "0-0-0"));
  enviar("cash", "R", "Ingreso");
  assert.throws(() => enviar("cash", "R", "Ingreso"));
  assert.equal(consultar("cash", ctx).saldo, 132.5);
  const operar=(accion,campos={},archivo)=>{
    const form=new FormData();
    for(const [k,v] of Object.entries({id:"J-1",version:consultar("cash",ctx).version,accion,...campos}))form.set(k,v);
    registrar("cash",ctx,form,archivo);
  };
  assert.throws(()=>operar("Cerrar caja",{importe:"144"}),/Diferencia/);
  const pdf={nombre:"voucher.pdf",id:"V"};
  operar("Anular recibo",{id:"Ref R",referencia:"Error"},pdf);
  assert.equal(consultar("cash",ctx).saldo,120);
  operar("Corregir recibo",{id:"Ref R",referencia:"R2",fecha:"2026-12-17",importe:"10",concepto:"Nuevo"});
  assert.equal(consultar("cash",ctx).saldo,130);
  operar("Anular recibo",{id:"R2",referencia:"Devolución"},pdf);
  const devolver={id:"R2",referencia:"E2",motivo:"Constancia firmada"};
  operar("Registrar devolución",devolver);
  assert.throws(()=>operar("Registrar devolución",devolver));
  assert.equal(consultar("cash",ctx).saldo,120);
  operar("Cerrar caja",{importe:"132.50"});
  assert.throws(()=>enviar("cash","otro","Ingreso"),/jornada/);
  operar("Abrir caja",{importe:"0"});
  operar("Ingreso",{importe:"5",concepto:"Prueba",referencia:"R3",fecha:"2026-12-17"});
  operar("Cerrar caja",{id:"J-2",importe:"5"});
  const deposito={jornadas:"J-2",importe:"125",fecha:"2026-12-17",operacion:"OP1"};
  assert.throws(()=>operar("Registrar depósito",deposito),/voucher/);
  operar("Registrar depósito",deposito,pdf);
  assert.throws(()=>operar("Registrar depósito",deposito,pdf));
  operar("Informar diferencia",{referencia:"No figura en extracto"});
  operar("Conciliar",{referencia:"Banco aclaró la fecha"});
  assert.equal(consultar("cash",ctx).filas.find(f=>f.id==="J-1").estado,"Conciliada");
  assert.equal(consultar("cash",ctx).filas.find(f=>f.id==="J-2").estado,"Conciliada");
  const pagoDevuelto={id:"P1",motivo:"Duplicado",referencia:"EG-D",constancia:"Firma 1"};
  operar("Abrir caja",{importe:"120"});
  const confirmado=ctx.est.confirmacion;
  const movimientoAntes=structuredClone(ctx.libro.movimientos);
  const reciboAntes=structuredClone(ctx.est.recibos[0]);
  assert.throws(()=>operar("Devolver pago acreditado",pagoDevuelto,pdf),/autorización institucional verificable/);
  assert.throws(()=>operar("Devolver pago acreditado",{...pagoDevuelto,autorizacion:"Aut-1"},pdf),/autorización institucional verificable/);
  assert.deepEqual(ctx.libro.movimientos,movimientoAntes);
  assert.deepEqual(ctx.est.recibos[0],reciboAntes);
  assert.equal(ctx.est.confirmacion,confirmado);
  ctx.libro.jornadas.find(j=>j.id==="J-1").deposito=undefined;
  operar("Devolver pago acreditado",pagoDevuelto,pdf);
  assert.equal(ctx.est.confirmacion,confirmado);
  assert.equal(ctx.est.recibos[0].verificacion,undefined);
  assert.equal(ctx.est.recibos[0].devolucion.egreso,"EG-D");
  assert.equal(consultar("cash",ctx).saldo,5);
  assert.throws(()=>operar("Devolver pago acreditado",{...pagoDevuelto,autorizacion:"Aut-1"},pdf));
  for(const decision of ["Aprobar","Rechazar"]){
    const form=new FormData();
    for(const [k,v] of Object.entries({accion:"Evaluar exoneración",dni:"10000001",ficha:decision,decision,sustento:"Partida",referencia:"Motivo",version:consultar("well",ctx).version}))form.set(k,v);
    assert.throws(()=>registrar("cash",ctx,form));
    registrar("well",ctx,form);
    form.set("version",consultar("well",ctx).version);
    assert.throws(()=>registrar("well",ctx,form),/decisión/);
    const fila=consultar("cash",ctx).filas.find(x=>x.id===decision.toUpperCase());
    assert.match(fila.estado,decision==="Aprobar"?/aprobada/:/pagar/);
    assert.ok(!fila.detalle.includes("Partida"));
  }
  const registro=consultar("secretary",ctx).filas.find(f=>f.vista==="registry");
  enviar("secretary",registro.id,"Registrar errores");
  assert.throws(()=>enviar("cash",registro.id,"Anotar confirmación"));
  enviar("secretary",registro.id,"Anotar confirmación");
  assert.match(consultar("secretary",ctx).filas.find(f=>f.vista==='registry' && f.id===registro.id).estado,/sin validar/);
  console.log(
    "OK: acceso cruzado, revocación, pago, matrícula, encuesta, acta, duplicados y versiones.",
  );
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

function probarIntegracion() {
  const entorno = {
    est: inicial("student"),
    doc: inicial("teacher"),
    libro: { version: 0, movimientos: [] },
  };
  const enviar = (rol, accion, campos) => {
    const f = new FormData();
    for (const [k, v] of Object.entries({
      ...campos,
      accion,
      version: consultar(rol, entorno).version,
    }))
      f.set(k, v);
    registrar(rol, entorno, f);
  };
  const calendario = {
    inicio: "2026-07-01",
    fin: "2026-12-31",
    extraInicio: "2027-01-01",
    extraFin: "2027-01-20",
  };
  assert.throws(() => enviar("cash", "Calendario", calendario));
  assert.throws(() =>
    enviar("secretary", "Calendario", { ...calendario, fin: "2027-01-01" }),
  );
  enviar("secretary", "Calendario", calendario);
  assert.deepEqual(entorno.est.matricula.calendario, calendario);
  const curso = cargar("data/demo/docente").carga[0].id;
  enviar("secretary", "Cierre", { curso, dia: "2026-12-22" });
  assert.equal(entorno.doc.cierres[curso], "2026-12-22");
  const anterior = {
    periodo: "2026-1",
    ciclo: "III",
    referencia: "A-99",
    unidades: "Sistemas",
  };
  enviar("secretary", "Antecedente", anterior);
  assert.throws(() => enviar("secretary", "Antecedente", anterior));
  const caso = {
    id: "EXP-12",
    area: "Secretaría Académica",
    tipo: "Constancia de notas",
    asunto: "Ejemplo",
    detalle: "Prueba",
    documentos: [],
    periodo: "2026-II",
    historial: [],
    estado: "En evaluación",
  };
  entorno.est.casos.push(caso);
  const paso = { id: caso.id, referencia: "Conforme" };
  enviar("secretary", "Aceptar", paso);
  assert.equal(caso.area, "Caja");
  assert.throws(() => enviar("cash", "Aceptar", paso));
  enviar("cash", "Aceptar", { ...paso, monto: "0", recibo: "Sin costo" });
  assert.equal(caso.area, "Secretaría Académica");
  enviar("secretary", "Aceptar", paso);
  assert.equal(caso.estado, "Aceptado");
  assert.equal(entorno.libro.pagosTramite, undefined);
  const nuevo = (id) => {
    const expediente = { ...caso, id, etapa: 0, estado: "En evaluación", historial: [] };
    entorno.est.casos.push(expediente);
    enviar("secretary", "Aceptar", { ...paso, id });
    return expediente;
  };
  const primero = nuevo("EXP-15");
  const segundo = nuevo("EXP-14");
  const pago = { ...paso, id: primero.id, monto: "12.35", recibo: "RC-13" };
  enviar("cash", "Aceptar", pago);
  assert.equal(entorno.libro.pagosTramite[0].centimos, 1235);
  assert.match(primero.historial.at(-1).texto, /Pago verificado/);
  const previo = structuredClone(entorno);
  assert.throws(() => enviar("cash", "Aceptar", {
    ...pago, id: segundo.id, recibo: " rc-13 ",
  }), /ya tiene un pago/);
  assert.deepEqual(entorno, previo);
  enviar("cash", "Observar", { id: segundo.id, referencia: "Revisar recibo", plazo: "2099-12-31" });
  assert.equal(segundo.estado, "Observado");
  assert.equal(entorno.libro.pagosTramite.length, 1);
  assert.equal(entorno.libro.movimientos.length, 0);
  const apoyo = {
    ...caso,
    id: "EXP-13",
    etapa: 0,
    area: "Bienestar Estudiantil",
    tipo: "Apoyo económico",
    estado: "En evaluación",
    historial: [],
    documentos: [{ id: "D1", nombre: "sustento.pdf" },{id:"D2",nombre:"dni.pdf"}],
  };
  entorno.est.casos.push(apoyo);
  const duplicado = { ...caso, id: apoyo.id };
  entorno.est.casos.push(duplicado);
  assert.throws(() => enviar("well", "Aceptar", { ...paso, id: apoyo.id }), /ambiguo/);
  entorno.est.casos.pop();
  const beneficio = {
    id: apoyo.id,
    referencia: "Informe",
    porcentaje: "25",
    vence: "2026-12-31",
  };
  assert.throws(() =>
    enviar("well", "Aceptar", { ...beneficio, porcentaje: "120" }),
  );
  assert.throws(()=>enviar("well","Aceptar",beneficio));
  const { aplicar } = cargar("lib/demo-registros");
  for (const paso of [1,2]) aplicar(entorno.est,"student",{accion:"matricula",valor:{
    paso,seleccion:["DA04"],encuestas:{bienestar:["Sí","Sí","Sí"]}
  }},[],"2026-12-17");
  assert.throws(()=>enviar("well","Aceptar",{...beneficio,porcentaje:"120"}));
  enviar("well", "Aceptar", beneficio);
  assert.match(apoyo.historial.at(-1).texto,/90.00/);
  for (const [paso, confirmar] of [[3,false],[3,true]])
    aplicar(
      entorno.est,
      "student",
      {
        accion: "matricula",
        valor: {
          paso,
          seleccion: ["DA04"],
          cupon: confirmar ? {} : undefined,
          declaracionAceptada: confirmar,
          beneficio: "fut",
          encuestas: { bienestar: ["Sí", "Sí", "Sí"] },
        },
      },
      [],
      "2026-12-17",
    );
  const cupon = entorno.est.matricula.cupon;
  assert.equal(cupon.importe, 90);
  entorno.est.recibos.push({
    id: "R1",
    cupon: cupon.codigo,
    importe: 90,
    operacion: "P1",
    fecha: "2026-12-17",
    documento: { nombre: "pago.pdf", id: "F1" },
  });
  enviar("cash","Abrir caja",{importe:"0"});
  enviar("cash", "Acreditar", { id: "R1", referencia: "Caja-1" });
  const revisar={id:"MAT-01",referencia:"Corregir datos",plazo:"2026-12-18"};
  assert.throws(()=>enviar("secretary","Observar",{...revisar,plazo:"2026-12-16"}));
  enviar("secretary","Observar",revisar);
  assert.throws(()=>enviar("secretary","Confirmar matrícula",revisar));
  const corregir={accion:"corregirMatricula",texto:"Datos rectificados"};
  assert.throws(()=>aplicar(entorno.est,"student",corregir,[],"2026-12-19"));
  aplicar(entorno.est,"student",corregir,[{id:"F2",nombre:"cambio.pdf"}],"2026-12-18");
  assert.equal(entorno.est.matricula.correcciones.length,1);
  assert.throws(()=>aplicar(entorno.est,"student",corregir,[],"2026-12-18"));
  enviar("secretary", "Confirmar matrícula", {
    id: "MAT-01",
    referencia: "REG-1",
  });
  assert.equal(entorno.est.confirmacion, "REG-1");
  assert.equal(consultar("secretary",entorno).filas.find(f=>f.vista==="registry").periodo,"2026-II");
  assert.equal(consultar("secretary",entorno).filas.find(f=>f.vista==="registry").estado,"Pendiente de acuse de REGISTRA");
  const { construirSeguimiento, inicialGestion } = cargar("lib/demo-gestion");
  const { conRegistros } = cargar("data/demo/escenario");
  const informe = construirSeguimiento([["student:12345678:"+conRegistros,{datos:entorno.est}]],inicialGestion());
  assert.equal(informe.matriculas[0].pago, "Acreditado");
  assert.equal(informe.matriculas[0].estado, "Confirmada");
  const { cargaVigente, alumnoDemo } = cargar("lib/demo-carga");
  const cursos = cargaVigente(entorno.est);
  const cursoMatriculado = cursos.find(c=>c.unidadId==="DA04");
  assert.ok(cursoMatriculado.alumnos.some(a=>a.id===alumnoDemo));
  const cargaId = cursoMatriculado.id;
  const marcas = {}, notas = {};
  for (const alumno of cursoMatriculado.alumnos) {
    marcas[alumno.id] = "Presente";
    notas[alumno.id] = {ue1:"14",ue2:"16",final:alumno.id===alumnoDemo?"18":"12"};
  }
  entorno.doc.cierres = {[cargaId]:"2026-12-31"};
  aplicar(entorno.doc,"teacher",{accion:"asistencia",cargaId,fecha:"2026-12-17",marcas},[],"2026-12-17",cursos);
  aplicar(entorno.doc,"teacher",{accion:"asistencia",cargaId,fecha:"2026-12-16",marcas:{...marcas,[alumnoDemo]:"Ausente"}},[],"2026-12-17",cursos);
  aplicar(entorno.doc,"teacher",{accion:"notas",cargaId,notas,cerrar:true},[],"2026-12-17",cursos);
  const {paraEstudiante} = cargar("lib/demo-enlace");
  const clave = "teacher:87654321:"+conRegistros;
  globalThis.campusCuentas ??= new Map();
  const cuentaPrevia = globalThis.campusCuentas.get(clave);
  globalThis.campusCuentas.set(clave,{datos:entorno.doc});
  const resultado = () => paraEstudiante(entorno.est).resultados[0];
  assert.equal(resultado().nota,undefined);
  assert.equal(resultado().asistencia.find(a=>a.fecha==="2026-12-17").marca,"Presente");
  const claveEst="student:12345678:"+conRegistros;
  const anteriorEst=globalThis.campusCuentas.get(claveEst);
  globalThis.campusCuentas.set(claveEst,{datos:entorno.est});
  const {avisosPortal}=cargar("lib/avisos");
  const {confirmarDecision,pendientes}=cargar("lib/demo-enlace");
  const falta=resultado().asistencia.find(a=>a.marca==="Ausente");
  const avisada=()=>avisosPortal(paraEstudiante(entorno.est),"student").some(a=>a.id==="falta:"+falta.id);
  assert.ok(avisada());
  const justificar=sesionId=>aplicar(entorno.est,"student",{accion:"solicitud",tipo:"justificacion",sesionId,periodo:"2026-II",asunto:"Justificación",detalle:"Sustento"},[{id:"J1",nombre:"prueba.pdf"}],"2026-12-17",cursos,[resultado()]);
  assert.throws(()=>justificar("sesion-ajena"),/Falta/);
  justificar(falta.id);
  assert.throws(()=>justificar(falta.id),/Falta/);
  const solicitud=pendientes().find(x=>x.id===entorno.est.casos[0].id);
  assert.ok(solicitud.motivo.includes("2026-12-16"));
  confirmarDecision({...solicitud,estado:"Aceptado",decisiones:[{rol:"academic",fecha:"2026-12-17",decision:"aceptar",respuesta:"Sustento válido"}]});
  assert.equal(resultado().asistencia.find(a=>a.id===falta.id).marca,"Justificado");
  assert.equal(avisada(),false);
  if(anteriorEst) globalThis.campusCuentas.set(claveEst,anteriorEst);
  else globalThis.campusCuentas.delete(claveEst);
  enviar("secretary","Publicar",{id:cargaId,referencia:"ACTA-FINAL"});
  assert.deepEqual(resultado().nota,notas[alumnoDemo]);
  if (cuentaPrevia) globalThis.campusCuentas.set(clave,cuentaPrevia);
  else globalThis.campusCuentas.delete(clave);
  console.log("OK: matrícula confirmada, lista docente, asistencia y publicación individual.");
  console.log(
    "OK: calendario, cierre, antecedente, derivación de ida y vuelta, descuento 25 %, acreditación y matrícula.",
  );
}
probarIntegracion();
