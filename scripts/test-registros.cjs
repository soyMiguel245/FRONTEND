process.env.NEXT_PUBLIC_DEMO_CON_REGISTROS="1";
const assert = require("node:assert/strict");
const cargar = require("./cargar-demo.cjs");
const {inicial,aplicar}=cargar("lib/demo-registros");
const {requisitos,descuentoVigente,periodoDemo,ausencias}=cargar("data/demo/periodo");
const {resumen}=cargar("lib/academico");
const {ASISTENCIA_MINIMA,cumpleAsistencia}=cargar("data/demo/academicos");
const {catalogoTramites}=cargar("data/demo/tramites");
const hoy="2026-11-19", doc=[{id:"DOC",nombre:"prueba.pdf"}];
const e=inicial("student"), d=inicial("teacher");
const enviar=(datos,op,adj=[],fecha=hoy)=>aplicar(datos,datos===e?"student":"teacher",op,adj,fecha);
const cargaId="CA-26B-DA";
const asistencia={accion:"asistencia",cargaId,fecha:hoy,marcas:{"EST-01":"Presente","EST-02":"Ausente"}};
assert.throws(()=>enviar(e,asistencia));
assert.throws(()=>enviar(d,{...asistencia,fecha:"2026-02-31"}));
assert.throws(()=>enviar(d,asistencia,[],"2027-03-01"),/cerrado/);
enviar(d,asistencia);
enviar(d,{...asistencia,marcas:{...asistencia.marcas,"EST-02":"Justificado"}});
assert.equal(d.sesiones.length,1);
assert.equal(d.sesiones[0].historial.length,2);
assert.equal(resumen(["Presente","Tardanza","Justificado","Ausente"]).porcentaje,50);
assert.equal(ASISTENCIA_MINIMA,75);
assert.equal(cumpleAsistencia(75),true);
assert.equal(cumpleAsistencia(74),false);
assert.equal(cumpleAsistencia(Number.NaN),false);
const fila={ue1:"13",ue2:"16",final:"17"};
const notas={accion:"notas",cargaId,cerrar:false,notas:{"EST-01":fila,"EST-02":fila}};
assert.throws(()=>enviar(d,{...notas,notas:{"EST-01":fila,"EST-02":{...fila,final:"21"}}}));
enviar(d,notas);
enviar(d,{...notas,cerrar:true});
assert.equal(d.actas[cargaId].estado,"En revisión");
assert.throws(()=>enviar(d,notas));
assert.throws(()=>enviar(d,asistencia),/cerrado/);
assert.equal(descuentoVigente("fut","",hoy),0);
const datosHermano={...periodoDemo,hermano:"H1",porcentajeHermano:10};
assert.equal(descuentoVigente("hermano","H1",hoy,datosHermano),12);
assert.equal(descuentoVigente("hermano","H2",hoy,datosHermano),0);
assert.equal(descuentoVigente("hermano","",hoy,{...datosHermano,hermano:""}),0);
assert.throws(()=>enviar(d,{accion:"publicar"}));
assert.throws(()=>enviar(d,{...notas,cargaId:"CA-26B-BD"}));
const franja={accion:"disponibilidad",dia:"Lunes",inicio:"09:00",fin:"11:00"};
enviar(d,franja);
assert.throws(()=>enviar(d,{...franja,inicio:"10:00"}));
assert.equal(inicial("teacher").sesiones.length,0);
assert.equal(requisitos("2027-01-05",true)[2].ok,false);
assert.equal(requisitos("2027-01-05",true,{...periodoDemo,autorizadoExtra:true})[2].ok,true);
assert.equal(descuentoVigente("fut","","2027-01-01"),0);
assert.equal(catalogoTramites.length,21);
for(const item of catalogoTramites){
  const op={accion:"solicitud",tipo:item.nombre,asunto:item.nombre,detalle:"Prueba del catálogo",periodo:"2026-II"};
  if(item.nombre==="Apoyo económico"){
    assert.throws(()=>enviar(e,op,doc),/selección/);
    for(const tipo of [item.nombre,"descuento","fut","fut_economico"]){
      const alumno=inicial("student");
      alumno.matricula={paso:2,seleccion:["DA04"],encuestas:{bienestar:["Sí","Sí","Sí"]}};
      const pedir=(archivos,periodo="2026-II")=>aplicar(alumno,"student",{...op,tipo,periodo,asunto:"Descuento por situación económica"},archivos,hoy);
      assert.throws(()=>pedir(doc,"2025-I"),/periodo/);
      assert.throws(()=>pedir([]),/sustento/);
      assert.throws(()=>pedir(doc),/sustento/);
      pedir([...doc,{id:"dni",nombre:"dni.pdf"}]);
      assert.equal(alumno.casos[0].area,item.ruta[0]);
      assert.equal(alumno.casos[0].estado,"En evaluación");
      assert.throws(()=>pedir([...doc,{id:'dni',nombre:'dni.pdf'}]),/pendiente/);
    }
    continue;
  }
  if(item.adjunto)assert.throws(()=>enviar(e,op));
  if(item.nombre==="Matrícula extemporánea"){
    assert.throws(()=>enviar(e,op,doc,"2026-12-31"),/inicia/);
    assert.throws(()=>enviar(e,op,doc,"2027-01-16"),/venció/);
    assert.throws(()=>enviar(e,op,[],"2027-01-01"),/sustento/);
    assert.throws(()=>enviar(e,{...op,periodo:"2025-I"},doc,"2027-01-15"),/periodo/);
    enviar(e,op,doc,"2027-01-15");
  }else enviar(e,op,item.adjunto?doc:[]);
  assert.equal(e.casos[0].area,item.ruta[0]);
  assert.equal(e.casos[0].estado,"En evaluación");
}
const paso=(paso,seleccion=["DA04"],cupon,declaracionAceptada=false)=>enviar(e,{accion:"matricula",valor:{declaracionAceptada,paso,seleccion,cupon,beneficio:"",encuestas:{bienestar:["Sí","No","Sí"]}}});
assert.throws(()=>enviar(e,{accion:"matricula",valor:{paso:1,seleccion:[],encuestas:{}}}));
paso(1);
assert.throws(()=>paso(2,["DA04","DA04"]));
paso(2);paso(3);
assert.throws(()=>paso(3,["DA04"],{importe:1}),/declaración/);
assert.throws(()=>paso(3,["ET04"],{importe:1},true),/selección cambió/);
assert.equal(e.matricula.cupon,undefined);
paso(3,["DA04"],{importe:1},true);
assert.equal(e.matricula.declaracionAceptada,true);
assert.equal(e.matricula.cupon.importe,120);
const pago={accion:"recibo",operacion:"12345",cupon:e.matricula.cupon.codigo,importe:120,fecha:hoy};
assert.throws(()=>enviar(e,{...pago,importe:1},doc));
assert.throws(()=>enviar(e,pago));
enviar(e,pago,doc);
assert.equal(e.recibos.length,1);
assert.throws(()=>enviar(e,pago,doc));
assert.throws(()=>enviar(e,{...pago,operacion:" 12345 "},[{id:"otro",nombre:"nuevo.pdf"}]),/revisión/);
enviar(e,{...pago,operacion:"12346"},doc);
assert.equal(e.recibos.length,2);
assert.throws(()=>enviar(e,{accion:"aprobar"}));
const subsanar={accion:"subsanar",id:"EXP-E01",texto:"Corrección"};
assert.throws(()=>enviar(e,subsanar,doc,"2027-01-01"));
enviar(e,subsanar,doc);
assert.throws(()=>enviar(e,subsanar,doc));
const solicitud={accion:"solicitud",tipo:"justificacion",periodo:ausencias[0].periodo,sesionId:ausencias[0].id,asunto:"Falta",detalle:"Sustento"};
assert.throws(()=>enviar(e,solicitud));
enviar(e,solicitud,doc);
assert.throws(()=>enviar(e,solicitud,doc));
console.log("OK · Operaciones, permisos, plazos, expedientes y transiciones académicas");

const {descargarDocumento}=cargar("lib/documentos");
const paginas=[];
let actual=[],descarga;
global.document={createElement(tipo){
  if(tipo==="a")return {click(){descarga=this.download}};
  return {getContext(){return {
    fillRect(){actual=[]},
    measureText(texto){return {width:texto.length*20}},
    fillText(texto,x,y){
      assert.ok(y<=1100 && x>=70);
      if(y>110 && y<1100){
        assert.ok(x+texto.length*20<=1614);
        actual.push(texto);
      }
    }
  }},toDataURL(){paginas.push(actual);return "data:image/jpeg;base64,/9j/2Q=="}};
}};
global.window={setTimeout(fn){fn()}};
const filas=Array.from({length:29},(_,i)=>"Unidad "+i);
descargarDocumento("Prueba",[...filas,"x".repeat(260)]);
assert.equal(descarga,"Prueba.pdf");
assert.equal(paginas.length,3);
assert.deepEqual(paginas.flat().slice(0,29),filas);
assert.equal(paginas.flat().slice(29).join(""),"x".repeat(260));
console.log("OK · Paginación, márgenes y texto largo del PDF");

const {revisarSeleccion}=cargar("lib/oferta-matricula");
const base={id:"U",nombre:"Unidad",creditos:24,vacantes:1,previa:"",previo:false,
  horario:[{dia:"Lunes",inicio:"08:00",fin:"09:00"}]};
const oferta={modalidad:"Regular",ciclo:"IV",plan:"2024",unidades:[base],aprobadas:[]};
const solicitudBase={seleccion:["U"],encuestas:{}};
assert.equal(revisarSeleccion(solicitudBase,oferta),"");
for(const campo of [{creditos:NaN},{creditos:-1},{vacantes:Infinity},{horario:[{dia:"Lunes",inicio:"09:00",fin:"08:00"}]},{creditos:25},{vacantes:0},{previa:"pendiente"}])
  assert.ok(revisarSeleccion(solicitudBase,{...oferta,unidades:[{...base,...campo}]}));
assert.match(revisarSeleccion({...solicitudBase,seleccion:["U","V"]},{...oferta,
  unidades:[{...base,creditos:2},{...base,id:"V",creditos:2}]}),/Cruce/);
for(const [modalidad,extra,unidad] of [
  ["Con créditos",{motivoAdelanto:"Adelanto solicitado"},{adelanto:true}],
  ["Extemporánea",{autorizadoExtra:true},{}],
  ["Ingresantes",{documentosIngreso:[{id:"1"},{id:"2"},{id:"3"}]},{}],
]){
  const o={...oferta,modalidad,ciclo:"I",ingresanteId:"I",unidades:[{...base,...unidad}]};
  assert.ok(revisarSeleccion(solicitudBase,o));
  assert.equal(revisarSeleccion({...solicitudBase,...extra},o),"");
}
assert.match(revisarSeleccion(solicitudBase,{...oferta,modalidad:"otra"}),/desconocida/);
assert.match(revisarSeleccion({...solicitudBase,documentosIngreso:[doc[0],doc[0],doc[0]]},{...oferta,modalidad:"Ingresantes",ciclo:"I",ingresanteId:"I"}),/documentos/);
const {periodoAplicable}=cargar("data/demo/periodo");
const extra=periodoAplicable({...solicitudBase,autorizadoExtra:true});
assert.equal(requisitos("2026-12-31",true,extra)[2].ok,false);
assert.equal(requisitos("2027-01-01",true,extra)[2].ok,true);
assert.equal(requisitos("2027-01-16",true,extra)[2].ok,false);
const repite={...oferta,modalidad:"Con repitencia"};
assert.ok(revisarSeleccion(solicitudBase,repite));
assert.equal(revisarSeleccion(solicitudBase,{...repite,unidades:[{...base,previo:true}]}),"");
console.log("OK · Cinco modalidades, créditos, requisitos, horarios y vacantes");
