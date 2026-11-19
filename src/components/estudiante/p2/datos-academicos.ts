/** Datos de demostración extraídos de MiCAMPUS_Estudiante_Actualizado.html.
 * No representan un registro institucional ni una API real. */
export const PLANES = {
  "2022": {
    "I": [
      "Administración del Centro de Procesamiento de Datos",
      "Aplicaciones en Internet",
      "Comunicación Oral",
      "Fundamentos y Diseño de Redes de Comunicación",
      "Mantenimiento Preventivo y Correctivo de Equipos Informáticos",
      "Sistemas Operativos"
    ],
    "II": [
      "Administración de servidores de red",
      "EFSRT",
      "Instalación y configuración de redes de comunicación",
      "Interpretación y producción de textos",
      "Ofimática",
      "Reparación de equipos de cómputo",
      "Seguridad y optimización de redes de comunicación"
    ],
    "III": [
      "Algoritmos y programación de computadoras",
      "Análisis y diseño de sistemas",
      "Base de datos",
      "Fundamentos de programación",
      "Inglés para la comunicación oral",
      "Organización de recursos TI",
      "Programación concurrente",
      "Protección del ambiente"
    ],
    "IV": [
      "Administración de base de datos",
      "Comportamiento ético",
      "Comprensión y redacción en inglés",
      "Desarrollo de aplicaciones",
      "EFSRT",
      "Fundamentos de desarrollo web",
      "Metodologías de desarrollo de software",
      "Programación distribuida"
    ],
    "V": [
      "Aplicaciones móviles",
      "Arquitectura de la información",
      "Desarrollo de aplicaciones web",
      "Desarrollo de recursos tics",
      "Herramientas de diseño gráfico",
      "Solución de problemas"
    ],
    "VI": [
      "Aplicaciones con webservices",
      "Arquitectura y programación web",
      "Comercio electrónico",
      "Desarrollo multimedia",
      "EFSRT",
      "Seguridad informática"
    ]
  },
  "2018": {
    "I": [
      "Administración del Centro de Procesamiento de Datos",
      "Ofimática",
      "Comunicación Oral",
      "Fundamentos y Diseño de Redes de Comunicación",
      "Mantenimiento Preventivo y Correctivo de Equipos Informáticos",
      "Sistemas Operativos"
    ],
    "II": [
      "Administración de servidores de red",
      "EFSRT",
      "Instalación y configuración de redes de comunicación",
      "Interpretación y producción de textos",
      "Aplicaciones en Internet",
      "Reparación de equipos de cómputo",
      "Seguridad y optimización de redes de comunicación"
    ],
    "III": [
      "Algoritmos y programación de computadoras",
      "Análisis y diseño de sistemas",
      "Base de datos",
      "Fundamentos de programación",
      "Inglés para la comunicación oral",
      "Metodologías de desarrollo de software",
      "Programación concurrente",
      "Protección del ambiente"
    ],
    "IV": [
      "Administración de base de datos",
      "Comportamiento ético",
      "Comprensión y redacción en inglés",
      "Desarrollo de aplicaciones",
      "EFSRT",
      "Fundamentos de desarrollo web",
      "Organización de recursos TI",
      "Programación distribuida"
    ],
    "V": [
      "Aplicaciones móviles",
      "Arquitectura de la información",
      "Desarrollo de aplicaciones web",
      "Desarrollo de recursos tics",
      "Herramientas de diseño gráfico",
      "Solución de problemas"
    ],
    "VI": [
      "Aplicaciones con webservices",
      "Arquitectura y programación web",
      "Comercio electrónico",
      "Desarrollo multimedia",
      "EFSRT",
      "Seguridad informática"
    ]
  }
} as const;
export type PlanKey = keyof typeof PLANES;
export const PROGRAMA = "Arquitectura de Plataformas y Servicios de TI";
export const CICLOS = ["I", "II", "III", "IV", "V", "VI"] as const;
export type Ciclo = (typeof CICLOS)[number];
export const PERIODOS = ["2025-I", "2025-II", "2026-I", "2026-II", "2027-I", "2027-II"] as const;
export type Periodo = (typeof PERIODOS)[number];
export const ASISTENCIAS = [96, 92, 100, 88, 65, 95] as const;
export const NOTAS_ORIGINALES = [17, 16, 18, 15, 10, 16] as const;
export const DOCENTES = ["María Flores Ramos", "José Huamán Quispe", "Rosa Cárdenas Soto", "Luis Salazar Torres", "María Flores Ramos", "José Huamán Quispe"];
export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"] as const;
export const HORAS = ["08:00–08:45", "08:45–09:30", "09:30–10:15", "10:15–11:00", "11:20–12:05", "12:05–12:50", "12:50–13:35", "13:35–14:15"] as const;
export const SEMANA = [[0,0,0,2,4,4,4,4],[1,1,1,3,5,5,5,5],[3,3,3,3,2,2,2,2],[5,5,5,5,0,0,1,1],[1,1,4,4,3,3,2,2]] as const;
export const TONOS = ["#dceaf8", "#d9eee8", "#f9e7ce", "#e8e0f5", "#f8dfdf", "#d8ecf1"] as const;
export const NOTAS = NOTAS_ORIGINALES.map((n, i) => ASISTENCIAS[i] > 70 ? n : 0);
export const CATALOGO: Record<PlanKey, Record<Ciclo, readonly string[]>> = PLANES;
export const normalizar = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const opcionesPeriodos = CICLOS.map((ciclo, i) => ({ ciclo, periodo: PERIODOS[i], label: `Ciclo ${ciclo} · ${PERIODOS[i]}` }));
