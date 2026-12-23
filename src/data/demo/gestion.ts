/** Datos de demostración de gestión institucional (Programador 3).
 * Programas y catálogo curricular tomados del HTML definitivo "MiCAMPUS - Sistema Integrado".
 * No constituyen información oficial ni una API de NestJS. */
import {conRegistros} from "./escenario";
import {PERIODO_MATRICULA} from "./matricula";

export const periodoGestion=PERIODO_MATRICULA;
export const CICLOS=["I","II","III","IV","V","VI"] as const;
export type Ciclo=typeof CICLOS[number];
export const CICLOS_PERIODO:readonly Ciclo[]=["II","IV","VI"];
export const DIAS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"] as const;
export const PROGRAMAS=["Producción Agropecuaria", "Electricidad Industrial", "Enfermería Técnica", "Arquitectura de Plataformas y Servicios de TI", "Construcción Civil"] as const;
export type Programa=typeof PROGRAMAS[number];
export const PROGRAMA_INICIAL:Programa="Arquitectura de Plataformas y Servicios de TI";
export const CATALOGO:Record<Programa,Record<Ciclo,readonly string[]>>={
 "Producción Agropecuaria":{
  "I":["Aplicaciones en Internet", "Botánica y Fisiología Vegetal", "Comunicación Oral", "Cultivo de Hortalizas", "Cultivo de Leguminosas y Granos Andinos", "Cultura Física y Deportiva", "Manejo y Conservación de Suelos", "Producción de Pastos y Forrajes", "Topografía Agrícola"],
  "II":["Cultivo de frutales", "Cultivo de raíces y tuberosas", "EFSRT", "Interpretación y producción de textos", "Mecanización agrícola", "Ofimática", "Operación de sistemas de riego", "Propagación de plantas en viveros"],
  "III":["Anatomía y fisiología animal", "Fundamentos de innovación tecnológica", "Inglés para la comunicación oral", "Instalaciones para la crianza animal", "Nutrición y alimentación animal", "Producción de cuyes y conejos", "Técnicas de mejoramiento animal"],
  "IV":["Comprensión y redacción en inglés", "Crianza de abejas", "EFSRT", "Innovación tecnológica", "Producción de aves", "Producción de ovinos, caprinos y camélidos", "Producción de porcinos", "Producción de vacunos"],
  "V":["Comportamiento ético", "Control de enfermedades metabólicas e infecciosas", "Control de enfermedades parasitarias", "Manejo integrado de plagas agrícolas", "Manejo y control de enfermedades agrícolas", "Oportunidades de negocios"],
  "VI":["Control de calidad de productos agropecuarios", "EFSRT", "Manejo pos cosecha", "Marketing de productos agropecuarios", "Plan de explotación agropecuaria", "Plan de negocios", "Procesamiento primario de productos agrícolas", "Procesamiento primario de productos pecuarios", "Solución de problemas"]
 },
 "Electricidad Industrial":{
  "I":["Circuitos Eléctricos", "Circuitos Electrónicos", "Mediciones Eléctricas", "Cálculos Eléctricos", "Instalaciones Eléctricas Domiciliarias", "Comunicación Oral", "Aplicaciones en Internet"],
  "II":["Diseño de diagramas y planos eléctricos", "EFSRT", "Electrónica digital", "Instalaciones eléctricas industriales", "Interpretación y producción textos", "Ofimática", "Riesgos y seguridad eléctrica", "Tableros eléctricos"],
  "III":["Redes de distribución en media y baja tensión", "Suministro con energías renovables", "Tecnología de los materiales electrotécnicos", "Sistemas eléctricos de potencias", "Mantenimiento de sistemas eléctricos", "Ingles para la comunicación oral", "Oportunidad de negocio"],
  "IV":["Comprensión y redacción en inglés", "EFSRT", "Instalación de máquinas y equipos eléctricos", "Mantenimiento de máquinas y equipos eléctricos industriales", "Optimización de sistemas eléctricos", "Plan de negocios", "Refrigeración industrial y aire acondicionado"],
  "V":["Comportamiento ético", "Mandos neumáticos y electroneumáticos", "Sensores y actuadores", "Sistemas de control y accionamiento de motores eléctricos industriales", "Sistemas electrónicos de potencia"],
  "VI":["Control de procesos industriales", "Controladores lógicos programables", "EFSRT", "Gestión de documentación técnica", "Mandos hidráulicos, y electrohidráulicos", "Sistemas inteligentes en edificaciones e industrias", "Solución de problemas"]
 },
 "Enfermería Técnica":{
  "I":["Anatomía y Fisiología", "Aplicaciones en Internet", "Atención de Enfermería a la persona, Familia y Comunidad", "Atención para la Prevención de Enfermedades", "Comunicación Oral", "Educación para la Salud", "Promoción de la Salud", "Salud Comunitaria"],
  "II":["Actividades de enfermería en salud pública", "Asistencia de enfermería en Inmunizaciones", "EFSRT", "Epidemiología", "Evaluación de la intervención de enfermería", "Interpretación y producción textos", "Matemática aplicada a la enfermería", "Ofimática", "Salud en desastres naturales"],
  "III":["Administración de medicamentos", "Asistencia básica hospitalaria", "Documentación en salud", "Inglés para la comunicación oral", "Microbiología"],
  "IV":["Atención de enfermería en urgencias y emergencias", "Comprensión y redacción en inglés", "Cultura ambiental", "EFSRT", "Estadística aplicada a la enfermería", "Procedimientos invasivos, no invasivos y de muestras biológicas", "Química aplicada a la enfermería"],
  "V":["Atención al usuario quirúrgico", "Atención del adulto", "Atención del niño y adolescente", "Comportamiento ético", "Salud materno neonatal"],
  "VI":["Asistencia al usuario con discapacidad", "Atención del adulto de mayor", "Atención del paciente en estado crítico", "Atención en salud mental", "EFSRT", "Solución de problemas"]
 },
 "Arquitectura de Plataformas y Servicios de TI":{
  "I":["Administración del Centro de Procesamiento de Datos", "Aplicaciones en Internet", "Comunicación Oral", "Fundamentos y Diseño de Redes de Comunicación", "Mantenimiento Preventivo y Correctivo de Equipos Informáticos", "Sistemas Operativos"],
  "II":["Administración de servidores de red", "EFSRT", "Instalación y configuración de redes de comunicación", "Interpretación y producción de textos", "Ofimática", "Reparación de equipos de cómputo", "Seguridad y optimización de redes de comunicación"],
  "III":["Algoritmos y programación de computadoras", "Análisis y diseño de sistemas", "Base de datos", "Fundamentos de programación", "Inglés para la comunicación oral", "Organización de recursos TI", "Programación concurrente", "Protección del ambiente"],
  "IV":["Administración de base de datos", "Comportamiento ético", "Comprensión y redacción en inglés", "Desarrollo de aplicaciones", "EFSRT", "Fundamentos de desarrollo web", "Metodologías de desarrollo de software", "Programación distribuida"],
  "V":["Aplicaciones móviles", "Arquitectura de la información", "Desarrollo de aplicaciones web", "Desarrollo de recursos tics", "Herramientas de diseño gráfico", "Solución de problemas"],
  "VI":["Aplicaciones con webservices", "Arquitectura y programación web", "Comercio electrónico", "Desarrollo multimedia", "EFSRT", "Seguridad informática"]
 },
 "Construcción Civil":{
  "I":["Aplicaciones en Internet", "Comunicación Oral", "Dibujo Técnico Topográfico", "Dibujo Topográfico Asistido por Computadora", "Fundamentos de Topografía", "Instrumentación Topográfica"],
  "II":["Dibujo de planos", "EFSRT", "Interpretación y producción textos", "Lectura de planos", "Ofimática", "Tópico de geotecnia", "Topografía aplicada a obras civiles"],
  "III":["Administración de la obra", "Análisis de suelos", "Fundamentos de innovación tecnológica", "Metrados de obra", "Oportunidades de negocio", "Organización del expediente técnico", "Programación de la obra"],
  "IV":["Costos y presupuestos en edificaciones", "EFSRT", "Encofrado y desencofrado", "Fierreria en construcción", "Innovación tecnológica", "Logística en almacén", "Plan de negocios", "Supervisión de la obra"],
  "V":["Albañilería y acabados", "Comportamiento ético", "Equipo y maquinaria de construcción", "Inglés para la comunicación oral", "Materiales de construcción", "Procesos constructivos en obras civiles", "Tecnología de concreto"],
  "VI":["Administración de personal de construcción civil", "Compresión y redacción en inglés", "EFSRT", "Gestión de calidad en la Construcción", "Instalaciones eléctricas, sanitarias y gas natural", "Legislación laboral en construcción", "Seguridad y salud ocupacional", "Solución de problemas", "Valorización y liquidación de obra"]
 }
};

export const NOTA_MINIMA=13;
export const ASISTENCIA_MINIMA=75;
export const CREDITOS_MAXIMOS=24;

/** Cuentas del directorio institucional. Las de inicio de sesión se sincronizan con el adaptador demo-auth. */
export const CUENTAS_SEMILLA=[
  {id:"12345678",nombre:"VALERIA QUISPE HUAMÁN",rol:"student"},
  {id:"87654321",nombre:"Lucía Mendoza Rojas",rol:"teacher"},
  {id:"11111111",nombre:"SECRETARÍA ACADÉMICA",rol:"secretary"},
  {id:"22222222",nombre:"RESPONSABLE DE CAJA",rol:"cash"},
  {id:"33333333",nombre:"BIENESTAR ESTUDIANTIL",rol:"well"},
  {id:"44444444",nombre:"ADMINISTRACIÓN TIC",rol:"admin"},
  {id:"55555555",nombre:"UNIDAD ACADÉMICA",rol:"academic"},
  {id:"77777777",nombre:"DIRECCIÓN GENERAL",rol:"director"}
] as const;

export const DOCENTE_DEMO={id:"87654321",nombre:"Lucía Mendoza Rojas",especialidad:"Tecnologías de la información",documentos:["Título profesional","Constancia de capacitación"]};

/** Rutas de atención tomadas del catálogo de trámites del HTML definitivo. */
export const RUTAS_TRAMITE={
  "Convalidación":["secretary","academic","director","secretary"],
  "Reserva de matrícula":["secretary","director","secretary"],
  "Licencia de estudios":["secretary","director","secretary"],
  "Subsanación de unidades desaprobadas":["academic","secretary"],
  "Justificación de inasistencia":["academic"],
  "Titulación":["secretary","cash","director","academic","director","secretary"]
} as const;
export type TipoTramite=keyof typeof RUTAS_TRAMITE;

/** El escenario inicial replica el HTML sin expedientes. NEXT_PUBLIC_DEMO_CON_REGISTROS=1 siembra casos ficticios. */
export const EXPEDIENTES_SEMILLA:{id:string;tipo:TipoTramite;estudiante:string;asunto:string;motivo:string;fecha:string;etapa:number}[]=conRegistros?[
  {id:"EXP-UA01",tipo:"Subsanación de unidades desaprobadas",estudiante:"Ana Pérez",asunto:"Base de datos · 2026-II",motivo:"Solicita evaluar la oferta de subsanación.",fecha:"2026-11-10",etapa:0},
  {id:"EXP-UA02",tipo:"Convalidación",estudiante:"Luis Ramos",asunto:"Fundamentos de programación",motivo:"Presenta sílabo de la institución de origen.",fecha:"2026-11-12",etapa:1},
  {id:"EXP-DG01",tipo:"Reserva de matrícula",estudiante:"Rosa Soto",asunto:"Periodo 2027-I",motivo:"Motivos laborales documentados.",fecha:"2026-11-14",etapa:1},
  {id:"EXP-DG02",tipo:"Licencia de estudios",estudiante:"Ana Pérez",asunto:"Un periodo académico",motivo:"Sustento adjunto en Secretaría.",fecha:"2026-11-15",etapa:1}
]:[];