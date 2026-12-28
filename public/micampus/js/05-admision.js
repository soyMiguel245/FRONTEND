/* MiCAMPUS 4 · Ficha pública, convocatoria e ingresantes. */
function publicShell(body) {
  return (
    '<div class="public-layout"><header class="pubhead">' +
    brand() +
    '<div class="actions">' +
    btn('Admisión', 'public', { cls: 'ghost small' }) +
    btn('Resultados', 'public-results', { cls: 'ghost small' }) +
    btn('Acceso institucional', 'login', { cls: 'secondary small', icon: 'user' }) +
    '</div></header><main class="pubcontent">' +
    body +
    '</main><footer class="pubfoot">' +
    E(db.institution.name) +
    ' · Admisión institucional</footer></div>'
  );
}

function publicHome() {
  const open = admOpen();
  return publicShell(
    '<div class="public-hero"><div class="hero-copy">' +
      tag(open ? 'Convocatoria abierta' : 'Convocatoria cerrada') +
      '<h1>Admisión ' +
      E((db.period.id || '').split('-')[0] || 'institucional') +
      '</h1><p>Inicia tu postulación a ' +
      E(db.institution.name) +
      '. Consulta las fechas, completa la ficha y preséntala en la institución.</p><div class="actions">' +
      btn('Llenar ficha de inscripción', 'public-start', { cls: 'primary', icon: 'file', disabled: !open }) +
      btn('Consultar resultados', 'public-results', { cls: 'secondary' }) +
      '</div></div><div class="campus-photo" role="img" aria-label="Campus institucional"></div></div><div class="grid12 section">' +
      panel(
        'Proceso de inscripción',
        '<div class="list">' +
          [
            'Completar la ficha de postulación',
            'Descargar, imprimir y firmar la ficha',
            'Realizar el pago en caja si corresponde',
            'Presentar documentos y rendir el examen presencial',
          ]
            .map(
              (t, i) =>
                '<div class="listrow"><div class="row"><span class="iconbox sm"><b>' +
                (i + 1) +
                '</b></span><strong>' +
                E(t) +
                '</strong></div></div>',
            )
            .join('') +
          '</div>',
        's7',
      ) +
      panel(
        'Información de la convocatoria',
        rowsOf({
          Estado: open ? 'Abierta' : 'Cerrada',
          Inscripción: (conv().from || '—') + ' al ' + (conv().to || '—'),
          Examen: conv().exam || '—',
          Instrucciones: conv().instructions || '—',
          Periodo: db.period.id || 'Sin convocatoria',
          Modalidad: 'Según convocatoria',
          'Derecho de admisión (demo)': money(db.fees.admission),
        }) +
          '<div class="section">' +
          notice('La ficha por sí sola no confirma la inscripción ni el ingreso.') +
          '</div>',
        's5',
      ) +
      '</div>',
  );
}

function publicForm() {
  const st = publicStep,
    groups = admGroups[st],
    titleText = groups[0],
    d = appDraft;
  let f = '';
  if (st === 0)
    f =
      input('DNI', 'dni', d.dni || '', 'text', {
        required: true,
        pattern: '[0-9]{8}',
        maxlength: 8,
        help: '8 dígitos',
      }) +
      input('Nombres', 'names', d.names || '', 'text', { required: true }) +
      input('Apellido paterno', 'ap1', d.ap1 || '', 'text', { required: true }) +
      input('Apellido materno', 'ap2', d.ap2 || '', 'text', { required: true }) +
      input('Fecha de nacimiento', 'born', d.born || '', 'date', { required: true }) +
      input('Correo electrónico', 'email', d.email || '', 'email', { required: true }) +
      input('Celular', 'phone', d.phone || '', 'text', { required: true, pattern: '[0-9]{9}', maxlength: 9 }) +
      input('Domicilio', 'address', d.address || '', 'text', { required: true }) +
      input('Departamento', 'department', d.department || '', 'text', { required: true }) +
      input('Provincia', 'province', d.province || '', 'text', { required: true }) +
      input('Distrito', 'district', d.district || '', 'text', { required: true });
  if (st === 1)
    f =
      input('Modalidad de inscripción', 'mode', d.mode || 'Ordinaria', 'select', {
        options: ['Ordinaria', 'Exoneración'],
        required: true,
      }) +
      input('Primera opción', 'program', d.program || db.programs[0] || '', 'select', {
        options: db.programs.length ? db.programs : ['Programa de ejemplo'],
        required: true,
      }) +
      input('Segunda opción (si corresponde)', 'program2', d.program2 || '', 'select', { options: db.programs }) +
      input('Motivo de exoneración (si corresponde)', 'exon', d.exon || '', 'text') +
      extraAdm(d) +
      input('Información complementaria', 'additional', d.additional || '', 'textarea') +
      input('Documento de sustento (si corresponde)', 'proof', '', 'file', { accept: '.pdf,.jpg,.png' });
  if (st === 2)
    f =
      input('Departamento del colegio', 'schoolDep', d.schoolDep || '', 'text', { required: true }) +
      input('Provincia del colegio', 'schoolProv', d.schoolProv || '', 'text', { required: true }) +
      input('Distrito del colegio', 'schoolDist', d.schoolDist || '', 'text', { required: true }) +
      schoolPicker(d) +
      input('Código modular', 'schoolCode', d.schoolCode || '', 'text') +
      input('Año de culminación', 'schoolYear', d.schoolYear || '', 'number', {
        min: 1900,
        max: 2030,
        required: true,
      }) +
      input('Tipo de institución', 'schoolType', d.schoolType || '', 'select', {
        options: ['Pública', 'Privada'],
        required: true,
      });
  if (st === 3) {
    const age = d.born ? +today().slice(0, 4) - +d.born.slice(0, 4) - (today().slice(5) < d.born.slice(5) ? 1 : 0) : 18;
    f =
      '<div class="wide">' +
      rowsOf({
        Postulante: (d.names || '') + ' ' + (d.ap1 || '') + ' ' + (d.ap2 || ''),
        DNI: d.dni || '—',
        Programa: d.program || '—',
        Modalidad: d.mode || '—',
        'Institución educativa': d.school || '—',
        ...admInfo(d),
      }) +
      '</div>' +
      (age < 18
        ? input('DNI del apoderado', 'guardianDni', d.guardianDni || '', 'text', {
            required: true,
            pattern: '[0-9]{8}',
          }) +
          input('Nombres y apellidos del apoderado', 'guardianName', d.guardianName || '', 'text', { required: true }) +
          input('Celular', 'guardianPhone', d.guardianPhone || '', 'text', { required: true, pattern: '[0-9]{9}' })
        : '') +
      '<div class="wide">' +
      notice('Revisa los datos. La ficha generada debe imprimirse, firmarse y presentarse presencialmente.') +
      '</div>';
  }
  return publicShell(
    title('Ficha de inscripción', titleText, btn('Volver a admisión', 'public', { cls: 'ghost', icon: 'left' })) +
      '<div class="grid12">' +
      panel(
        '',
        steps(
          admGroups.map((a) => a[0]),
          st,
        ) +
          form(
            'public-form',
            '<div class="fieldgrid">' + f + '</div>',
            (st ? btn('Anterior', 'public-prev') : '') +
              btn(st === 3 ? 'Generar ficha' : 'Continuar', '', { cls: 'primary', submit: true }),
          ),
        's8',
      ) +
      panel(
        'Antes de continuar',
        notice('Utiliza datos ficticios para recorrer este prototipo. No se envían datos a la institución.') +
          '<div style="margin-top:13px">' +
          rowsOf({ Periodo: db.period.id, Paso: st + 1 + ' de 4', Estado: 'Borrador de ficha' }) +
          '</div>',
        's4',
      ) +
      '</div>',
  );
}

function publicDone() {
  const a = db.applicants.find((x) => x.id === appDraft.id) || db.applicants.at(-1);
  return publicShell(
    title('Ficha de inscripción generada', 'Presenta la ficha y los documentos requeridos en el instituto.') +
      '<div class="grid12">' +
      panel(
        'Ficha de postulación',
        notice('Ficha guardada. La inscripción se confirma de manera presencial.', 'good') +
          rowsOf({
            Código: a?.id || 'ASP-DEMO',
            Postulante: a?.name || 'Postulante',
            DNI: a?.dni || '—',
            Programa: a?.program || '—',
            Estado: 'Ficha generada',
          }) +
          '<div class="formfoot">' +
          btn('Descargar ficha PDF', 'download-adm', { cls: 'primary', icon: 'download', data: { id: a?.id || '' } }) +
          btn('Volver a admisión', 'public') +
          '</div>',
        's8',
      ) +
      panel(
        'Siguientes pasos',
        '<div class="list">' +
          ['Imprimir y firmar', 'Pagar en caja si corresponde', 'Presentar documentos', 'Rendir el examen presencial']
            .map((t) => '<div class="listrow">' + I('checkfile') + '<span class="grow">' + E(t) + '</span></div>')
            .join('') +
          '</div>',
        's4',
      ) +
      '</div>',
  );
}

function publicResults() {
  return publicShell(
    title('Resultados de admisión', 'Los resultados oficiales se consultan en la página institucional.') +
      panel(
        'Consulta de referencia',
        notice('La evaluación y publicación oficial se realizan fuera de MiCAMPUS.') +
          '<div class="section"><a class="btn primary" target="_blank" rel="noopener noreferrer" href="https://iestppampastayacaja.edu.pe/">Ir a la página institucional ' +
          I('external') +
          '</a></div><div class="section">' +
          table(
            ['Postulante ficticio', 'Estado en la simulación'],
            db.applicants
              .filter((a) => a.status !== 'Ficha generada')
              .map((a) => [E(a.name), tag(a.admit ? 'Ingresante validado' : a.status)]),
            'Aún no hay resultados de ejemplo',
          ) +
          '</div>',
        's12',
      ),
  );
}

function admissionConfig() {
  let x = db.records['V-ADM-09']?.at(-1)?.data || {};
  return (
    title('Convocatoria de admisión', 'Configura el acceso a la ficha pública.') +
    '<div class="grid12">' +
    panel(
      'Información de convocatoria',
      form(
        'admission-config',
        '<div class="fieldgrid">' +
          input('Convocatoria', 'title', x.title || 'Admisión ' + (db.period.id || '2026-2'), 'text', {
            required: true,
          }) +
          input('Estado de ficha', 'state', db.period.admission, 'select', {
            options: ['Cerrada', 'Abierta', 'Finalizada'],
            required: true,
          }) +
          input('Inicio de inscripción', 'from', x.from || db.period.start, 'date', { required: true }) +
          input('Fin de inscripción', 'to', x.to || db.period.regularTo, 'date', { required: true }) +
          input('Fecha de examen', 'exam', x.exam || '', 'date', { required: true }) +
          input(
            'Instrucciones',
            'instructions',
            x.instructions || 'Presentar ficha firmada y documentos en la institución.',
            'textarea',
            { required: true },
          ) +
          '</div>',
        btn('Guardar convocatoria', '', { cls: 'primary', submit: true }),
      ),
      's8',
    ) +
    panel(
      'Página de admisión',
      rowsOf({ Estado: db.period.admission, Periodo: db.period.id }) +
        '<div class="section">' +
        btn('Ver página pública', 'public', { cls: 'secondary', icon: 'external' }) +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function incomingPage() {
  const rows = db.applicants
    .filter((a) => !a.period || a.period === db.period.id)
    .map((a) => [
      E(a.id),
      '<b>' + E(a.name) + '</b><small>' + E(a.dni) + '</small>',
      E(a.program),
      tag(a.admit ? 'Ingresante registrado' : a.status),
      tag(a.paid ? 'Pagado' : 'Pendiente', 'neutral'),
      a.admit
        ? ex('Consultar', 'hist', a.dni)
        : btn('Verificar ingreso', 'incoming-open', { cls: 'small primary', data: { id: a.id } }),
    ]);
  return (
    title(
      'Registro de ingresantes',
      'Registra únicamente la relación oficial de vacantes confirmadas por Admisión.',
      btn('Registrar desde relación oficial', 'incoming-open', { cls: 'primary', icon: 'plus', data: { id: 'new' } }),
    ) +
    '<div class="grid12">' +
    panel(
      'Fichas y relación oficial',
      tableSearch('incoming') +
        '<div data-table="incoming">' +
        table(['Ficha', 'Postulante', 'Programa', 'Estado', 'Admisión', 'Acción'], rows) +
        '</div>',
      's12',
    ) +
    '</div>'
  );
}

function incomingForm(id) {
  let a = db.applicants.find((x) => x.id === id) || {};
  openModal(
    'Validación del ingresante',
    notice(
      'La vacante y los documentos se verifican según la relación oficial de Admisión. No se califica el examen desde MiCAMPUS.',
    ) +
      '<div style="height:13px"></div>' +
      form(
        'incoming',
        '<div class="fieldgrid">' +
          input('DNI de ejemplo', 'dni', a.dni || '', 'text', { required: true, pattern: '[0-9]{8}' }) +
          input('Nombre completo', 'name', a.name || '', 'text', { required: true }) +
          input('Programa', 'program', a.program || db.programs[0] || '', 'select', {
            options: db.programs.length ? db.programs : ['Programa de ejemplo'],
            required: true,
          }) +
          pick(
            'Plan de estudios',
            'plan',
            [...new Set(db.plans.map((x) => x.name))],
            db.plans.filter((x) => x.program === (a.program || db.programs[0])).at(-1)?.name,
          ) +
          input('Vacante oficial confirmada', 'vacancy', a.admit, 'check', { required: true }) +
          input('Documentos verificados', 'docs', a.documents, 'check', { required: true }) +
          input('Referencia de relación oficial', 'reference', a.reference || 'REL-DEMO', 'text', { required: true }) +
          '</div>',
        btn('Cancelar', 'close-modal') + btn('Registrar ingresante', '', { cls: 'primary', submit: true }),
        'data-id="' + E(id) + '"',
      ),
  );
}

function schoolPicker(d) {
  return (
    input('Institución educativa', 'school', d.school, 'text', { required: true }).replace(
      'name="school"',
      'name="school" list="schools"',
    ) +
    '<datalist id="schools">' +
    (db.records['V-ADM-11'] || [])
      .map((x) => '<option value="' + E(x.data.x3) + '">' + E(x.data.x4) + '</option>')
      .join('') +
    '</datalist>'
  );
}

function admInfo(d) {
  return {
    Nacimiento: d.born,
    Correo: d.email,
    Celular: d.phone,
    Domicilio: [d.address, d.district, d.province, d.department].filter(Boolean).join(', '),
    'Estado civil': d.civil,
    Lengua: d.langOther || d.lang,
    Discapacidad: d.disDetail || d.disability,
    Modalidad: d.mode,
    Exoneración: d.exon,
    'Segunda opción': d.program2,
    Colegio: d.school,
    'Código modular': d.schoolCode,
    Gestión: d.schoolType,
    Procedencia: [d.schoolDep, d.schoolProv, d.schoolDist].filter(Boolean).join(' / '),
    Año: d.schoolYear,
    Apoderado: d.guardianName,
    'DNI apoderado': d.guardianDni,
    'Teléfono apoderado': d.guardianPhone,
    Sustento: d.proof,
    'Información complementaria': d.additional,
  };
}
