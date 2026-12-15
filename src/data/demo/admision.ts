type Campo = {
  key: string;
  label: string;
  type: string;
  options?: string[];
  pattern?: string;
  full?: boolean;
};

export const secciones: { title: string; fields: Campo[] }[] = [
  { title: "Datos de inscripción", fields: [
    {key: "mode",label: "Modalidad de inscripción",type: "select-one",options: ["Ordinaria", "Exoneración"]},
    {key: "exoneration",label: "Motivo de exoneración",type: "text"},
    {key: "receipt",label: "Número de recibo",type: "text"}
  ] },
  { title: "Datos personales", fields: [
    {key: "last",label: "Apellidos",type: "text"},
    {key: "names",label: "Nombres",type: "text"},
    {key: "dni",label: "DNI",type: "text",pattern: "[0-9]{8}"},
    {key: "birth",label: "Fecha de nacimiento",type: "date"},
    {key: "age",label: "Edad",type: "text"},
    {key: "civil",label: "Estado civil",type: "select-one",options: ["Soltero(a)", "Casado(a)", "Conviviente", "Divorciado(a)", "Viudo(a)"]},
    {key: "language",label: "Lengua materna",type: "text"},
    {key: "region",label: "Región",type: "text"},
    {key: "province",label: "Provincia",type: "text"},
    {key: "district",label: "Distrito",type: "text"},
    {key: "address",label: "Domicilio",type: "text",full: true},
    {key: "phone",label: "Celular",type: "tel",pattern: "9[0-9]{8}"},
    {key: "email",label: "Correo electrónico",type: "email"},
    {key: "disability",label: "¿Presenta alguna discapacidad?",type: "select-one",options: ["No", "Sí"]},
    {key: "disabilityDetail",label: "Especifique la discapacidad",type: "text"},
    {key: "parentDni",label: "DNI del padre o madre",type: "text",pattern: "[0-9]{8}"},
    {key: "parentPhone",label: "Celular del padre o madre",type: "text",pattern: "9[0-9]{8}"}
  ] },
  { title: "Programa de estudios", fields: [
    {key: "program",label: "Primera opción",type: "select-one",options: ["Producción Agropecuaria", "Electricidad Industrial", "Enfermería Técnica", "Arquitectura de Plataformas y Servicios de TI", "Construcción Civil"]},
    {key: "program2",label: "Segunda opción (si corresponde)",type: "select-one",options: ["", "Producción Agropecuaria", "Electricidad Industrial", "Enfermería Técnica", "Arquitectura de Plataformas y Servicios de TI", "Construcción Civil"]}
  ] },
  { title: "Educación secundaria", fields: [
    {key: "school",label: "Institución educativa de procedencia",type: "text",full: true},
    {key: "schoolCondition",label: "Condición",type: "text"},
    {key: "schoolCode",label: "Código modular",type: "text",pattern: "[0-9]{7}"},
    {key: "schoolYear",label: "Año de culminación",type: "number"},
    {key: "schoolType",label: "Tipo de institución educativa",type: "select-one",options: ["Pública", "Privada", "Otra"]}
  ] }
];
