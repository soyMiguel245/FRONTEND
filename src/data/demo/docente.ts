import {conRegistros} from "./escenario";
import { PERIODO_MATRICULA } from "./matricula";
export const periodo=PERIODO_MATRICULA;
export const docente="Lucía Mendoza Rojas";
const base={programaId:"DSI",programa:"Desarrollo de Sistemas de Información",docenteId:"DOC-01",periodo,apertura:"2026-07-01",cierre:"2026-12-31"};
const asignaciones = [
  {...base,id:"CA-26B-DA",unidadId:"DA04",unidad:"Desarrollo de aplicaciones",ciclo:"IV",teoria:2,practica:4,dia:"Lunes",hora:"08:00 – 12:30",aula:"Laboratorio 1",alumnos:[
    {id:"EST-01",matriculaId:"MAT-01",nombre:"Ana Pérez"},{id:"EST-02",matriculaId:"MAT-02",nombre:"Luis Ramos"}],habilitado:true},
  {...base,id:"CA-26B-BD",unidadId:"BD02",unidad:"Base de datos",ciclo:"II",teoria:2,practica:2,dia:"Martes",hora:"14:00 – 17:00",aula:"Laboratorio 2",alumnos:[{id:"EST-03",matriculaId:"MAT-03",nombre:"Rosa Soto"}],habilitado:false},
  {...base,id:"CA-26B-PI",unidadId:"PI06",unidad:"Proyecto integrador",ciclo:"VI",teoria:1,practica:3,dia:"Viernes",hora:"08:00 – 11:00",aula:"Laboratorio 1",alumnos:[],habilitado:true}
];
export const carga = conRegistros ? asignaciones : [{...asignaciones[0], alumnos: []}];
export type Unidad=typeof carga[number];
