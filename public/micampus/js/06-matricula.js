/* MiCAMPUS 4 · Matrícula, requisitos y consultas del estudiante. */
function academicPage() {
  const s = student(),
    p = s.previous,
    u = p.units ? Math.round((p.approved / p.units) * 100) : 0;
  return (
    title('Información académica', 'Consulta tu trayectoria académica, créditos y unidades didácticas por periodo.') +
    '<div class="grid12">' +
    identity(s) +
    metric('Unidades cursadas', p.units, 'Periodos anteriores', 'book') +
    metric('Unidades aprobadas', p.approved, u + ' % de las unidades', 'check') +
    metric('Créditos aprobados', p.credits, 'De ' + p.total + ' créditos cursados', 'chart') +
    metric('Créditos por recuperar', Math.max(0, p.total - p.credits), s.failed.length + ' unidad(es)', 'alert') +
    panel(
      'Avance de unidades cursadas',
      '<div class="row" style="align-items:baseline;margin-bottom:10px"><span class="big-number">' +
        u +
        ' %</span><span class="muted">' +
        p.approved +
        ' de ' +
        p.units +
        ' unidades aprobadas</span></div>' +
        bar(u) +
        '<div class="section">' +
        (p.units
          ? rowsOf({
              'Último periodo': p.period,
              'Créditos obtenidos': p.credits,
              'Unidades pendientes': s.failed.length,
            })
          : empty('Tu trayectoria comienza aquí', 'Las notas oficiales aparecerán cuando se publiquen.')) +
        '</div>',
      's7',
    ) +
    panel(
      'Situación académica',
      s.failed.length
        ? '<div class="notice"><div>' +
            s.failed
              .map(
                (id) =>
                  '<b>' +
                  E(courseName(id)) +
                  '</b><p>Unidad pendiente de recuperación o repitencia · ' +
                  course(id).credits +
                  ' créditos</p>',
              )
              .join('') +
            '</div></div><div class="section">' +
            go('Consultar matrícula', 'RF-EST-010', 'secondary') +
            '</div>'
        : notice(
            s.kind === 'egreso'
              ? 'Trayectoria concluida; consulta tu historial y trámites.'
              : 'No se muestran unidades pendientes en este expediente de ejemplo.',
            'good',
          ) +
            '<div class="section">' +
            rowsOf({ Situación: s.situation, Ciclo: s.cycle, Periodo: db.period.id }) +
            '</div>',
      's5',
    ) +
    '</div>'
  );
}

function eligibility(s) {
  const e = enr(s.id);
  return [
    ['Situación académica', s.academic, 'Secretaría Académica'],
    ['Expediente de admisión', s.docs, 'Secretaría Académica'],
    [
      'Encuesta de Bienestar',
      s.survey || !db.settings.surveyRequired,
      db.settings.surveyRequired ? 'Bienestar Estudiantil' : 'No obligatoria',
    ],
    ['Oferta y horario', db.schedule === 'Publicado', 'Programación académica'],
    ['Periodo de matrícula', matWindow(), today() + ' · ' + db.period.matricula],
  ];
}

function canMat(s) {
  return (
    s.kind !== 'egreso' &&
    !['Licencia', 'Retiro', 'Retirado', 'Reserva', 'Reserva de matrícula'].includes(s.situation) &&
    eligibility(s).every((x) => x[1])
  );
}

function requirementsPage() {
  const s = student(),
    e = enr(),
    ok = canMat(s);
  return (
    title('Estado de requisitos', 'Verifica las condiciones para realizar tu matrícula.') +
    '<div class="grid12">' +
    identity(s) +
    panel(
      'Requisitos de matrícula',
      table(
        ['Requisito', 'Responsable', 'Estado'],
        eligibility(s).map(([a, b, c]) => [E(a), E(c), tag(b ? 'Conforme' : 'Por completar')]),
      ) +
        '<div class="section">' +
        notice(
          ok
            ? 'Tus requisitos permiten iniciar la matrícula.'
            : 'La matrícula se habilita al cumplir los requisitos y estar dentro del periodo autorizado.',
          ok ? 'good' : 'info',
        ) +
        '</div><div class="formfoot">' +
        go('Encuesta de Bienestar', 'V-MAT-03', 'secondary') +
        btn('Realizar matrícula', 'start-mat', { cls: 'primary', disabled: !ok || enrolled(e) }) +
        '</div>',
      's8',
    ) +
    panel(
      'Calendario y seguimiento',
      rowsOf({
        Periodo: db.period.id,
        Matrícula: db.period.matricula,
        'Inicio regular': db.period.regularFrom,
        'Fin regular': db.period.regularTo,
        'Estado de solicitud': e?.state || 'Sin solicitud',
      }) +
        '<div class="section">' +
        go('Consultar estado de pago', 'V-MAT-07', 'secondary') +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function candidateCourses(s) {
  return db.offer.filter(
    (c) =>
      inPlan(s, c) &&
      !s.passed?.includes(c.id) &&
      (c.cycle === s.cycle || s.failed.includes(c.id) || s.extra?.includes(c.id)),
  );
}

function courseCredits(ids) {
  return ids.reduce((n, id) => n + Number(course(id).credits || 0), 0);
}

function conflicts(ids) {
  let seen = new Set();
  for (let id of ids) {
    let c = course(id),
      k = c.day + '-' + c.slot;
    if (seen.has(k)) return true;
    seen.add(k);
  }
  return false;
}

function available(c) {
  return (
    c.cap - db.enrollments.filter((e) => enrolled(e) && e.period === db.period.id && e.courses.includes(c.id)).length
  );
}

function matWizard(id) {
  const s = student(),
    e = enr();
  if (enrolled(e)) return enrollmentHistory();
  if (id === 'V-MAT-02' || id === 'V2-MAT-02' || id === 'V-MAT-01' || id === 'RF-MAT-001' || id === 'RF-MAT-003')
    matStep = 0;
  if (['V-MAT-04', 'RF-MAT-004', 'V2-MAT-01', 'V2-MAT-03', 'V2-MAT-04', 'RF-MAT-006'].includes(id)) matStep = 1;
  if (id === 'V-MAT-05') matStep = 2;
  if (['V-MAT-06', 'RF-MAT-007'].includes(id)) matStep = 3;
  if (!matInitialized) {
    matIds = e?.courses?.slice() || candidateCourses(s).map((c) => c.id);
    matInitialized = true;
  }
  let content = '',
    step = matStep,
    ok = canMat(s);
  if (e && e.state !== 'Borrador' && e.state !== 'Observada' && e.state !== 'Anulada') return enrollmentStatus();
  if (step === 0) {
    content =
      table(
        ['Requisito', 'Estado', 'Área'],
        eligibility(s).map(([a, b, c]) => [E(a), tag(b ? 'Conforme' : 'Por completar'), E(c)]),
      ) +
      (!ok
        ? '<div class="section">' +
          notice('La selección se habilita cuando los requisitos estén conformes y la matrícula esté disponible.') +
          '</div>'
        : '') +
      '<div class="formfoot">' +
      go('Consultar requisitos', 'V-MAT-02') +
      btn('Continuar', 'mat-next', { cls: 'primary', disabled: !ok }) +
      '</div>';
  }
  if (step === 1) {
    const rows = candidateCourses(s).map((c) => [
      '<label class="check"><input type="checkbox" data-mat-course="' +
        E(c.id) +
        '" ' +
        (matIds.includes(c.id) ? 'checked' : '') +
        (available(c) <= 0 || s.kind === 'primera' ? ' disabled' : '') +
        ' aria-label="Seleccionar ' +
        E(c.name) +
        '"></label>',
      '<b>' + E(c.name) + '</b><small>' + E(c.id) + (s.failed.includes(c.id) ? ' · Repitencia' : '') + '</small>',
      E(c.cycle),
      E(c.credits),
      E(c.hours),
      E(c.section),
      E(available(c)),
      E(
        c.day >= 0 && c.slot >= 0
          ? ['Lu', 'Ma', 'Mi', 'Ju', 'Vi'][c.day] + ' ' + ['08:00', '09:45', '11:30'][c.slot]
          : 'Por programar',
      ),
    ]);
    content =
      '<p class="muted" style="margin-bottom:13px">' +
      E(
        s.kind === 'primera'
          ? 'Las unidades del primer ciclo están precargadas. Revisa la sección y confirma la selección.'
          : s.failed.length
            ? 'Prioriza las unidades desaprobadas antes de las unidades de continuidad.'
            : 'Selecciona las unidades disponibles del periodo.',
      ) +
      '</p>' +
      table(['', 'Unidad didáctica', 'Ciclo', 'Créd.', 'Horas', 'Sec.', 'Vacantes', 'Horario'], rows) +
      (!rows.length ? notice('La oferta del ciclo todavía no se encuentra publicada.') : '') +
      '<div class="formfoot">' +
      btn('Anterior', 'mat-prev') +
      (s.kind === 'primera' ? '' : go('Solicitar adelanto o regularización', 'V-TRA-14', 'secondary')) +
      btn('Continuar', 'mat-next', { cls: 'primary', disabled: !ok || !matIds.length }) +
      '</div>';
  }
  if (step === 2) {
    const b = benefit(s.id);
    content =
      rowsOf({
        Concepto: 'Matrícula presencial',
        'Importe de referencia': money(db.fees.matricula),
        'Beneficio autorizado': b ? String(b.discount || 0) + ' %' : 'Sin beneficio autorizado',
      }) +
      '<div class="section">' +
      notice('El pago se realiza en la caja del instituto. No se solicitan tarjetas ni pagos en línea.') +
      '</div><div class="formfoot">' +
      btn('Anterior', 'mat-prev') +
      go('Solicitar apoyo económico', 'V-TRA-01', 'secondary') +
      btn('Continuar', 'mat-next', { cls: 'primary' }) +
      '</div>';
  }
  if (step === 3) {
    content =
      table(
        ['Unidad didáctica', 'Créditos', 'Sección'],
        matIds.map((c) => [E(course(c).name), E(course(c).credits), E(course(c).section)]),
      ) +
      '<div class="section">' +
      notice('Revisa la selección. La solicitud será evaluada por Secretaría después de la verificación del pago.') +
      '</div><div class="formfoot">' +
      btn('Anterior', 'mat-prev') +
      btn('Guardar borrador', 'mat-draft') +
      btn('Enviar solicitud', 'mat-send', { cls: 'primary', disabled: !ok || !matIds.length }) +
      '</div>';
  }
  return (
    title(
      s.kind === 'primera' ? 'Primera matrícula' : 'Mi matrícula',
      db.period.id + ' · Ciclo ' + s.cycle,
      tag(e?.state || 'Borrador'),
    ) +
    '<div class="grid12">' +
    panel(
      '',
      steps(['Requisitos', 'Unidades didácticas', 'Pago y beneficios', 'Confirmación'], matStep) + content,
      's8',
    ) +
    panel(
      'Resumen de selección',
      rowsOf({
        Estudiante: s.name,
        Programa: s.program,
        Tipo: s.kind === 'primera' ? 'Ingresante' : s.failed.length ? 'Continuidad con repitencia' : 'Regular',
        Unidades: matIds.length,
        Créditos: courseCredits(matIds) + ' / ' + db.settings.credits,
        Horas: matIds.reduce((a, id) => a + Number(course(id).hours || 0), 0),
      }) +
        '<div style="margin-top:10px">' +
        bar((courseCredits(matIds) / db.settings.credits) * 100) +
        '</div>' +
        (conflicts(matIds)
          ? '<div class="section">' + notice('Se detectaron cruces de horario. Ajusta la selección.', 'err') + '</div>'
          : ''),
      's4',
    ) +
    '</div>'
  );
}

function enrollmentStatus() {
  const s = student(),
    e = enr();
  if (!e)
    return (
      title('Estado de matrícula', db.period.id) +
      panel(
        'Solicitudes',
        empty(
          'Sin solicitud de matrícula',
          'Consulta los requisitos antes de iniciar.',
          go('Ver requisitos', 'V-MAT-02', 'primary'),
        ),
      )
    );
  return (
    title('Mi matrícula', 'Seguimiento de solicitud para ' + db.period.id, tag(e.state)) +
    '<div class="grid12">' +
    panel(
      'Solicitud ' + e.id,
      rowsOf({
        Estudiante: s.name,
        Tipo: e.type,
        Estado: e.state,
        'Fecha de envío': e.created,
        'Pago presencial': e.payment,
        Recibo: e.receipt || '—',
      }) +
        (e.observation
          ? '<div class="section">' + notice(e.observation, 'err', 'Observación de Secretaría') + '</div>'
          : '') +
        '<div class="section">' +
        table(
          ['Unidad', 'Créditos'],
          e.courses.map((id) => [E(courseName(id)), E(course(id).credits)]),
        ) +
        '</div><div class="formfoot">' +
        (e.state === 'Observada'
          ? btn('Subsanar solicitud', 'mat-subsanar', { cls: 'primary' })
          : enrolled(e)
            ? btn('Descargar ficha', 'download-mat', { cls: 'primary', icon: 'download', data: { id: e.id } })
            : go('Consultar estado de pago', 'V-MAT-07', 'primary')) +
        '</div>',
      's8',
    ) +
    panel(
      'Seguimiento',
      '<div class="list">' +
        [
          ['Solicitud enviada', e.state !== 'Borrador'],
          ['Pago registrado', e.payment === 'Pagado'],
          ['Matrícula aprobada', enrolled(e)],
          ['Registro oficial', e.state === 'Registrada en REGISTRA'],
        ]
          .map(
            ([t, ok]) =>
              '<div class="listrow"><div class="row"><span class="iconbox sm">' +
              I(ok ? 'check' : 'clock') +
              '</span><b>' +
              E(t) +
              '</b></div>' +
              tag(ok ? 'Completado' : 'En espera') +
              '</div>',
          )
          .join('') +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function enrollmentHistory() {
  let s = student();
  let list = db.enrollments.filter((e) => e.student === s.id);
  return (
    title('Historial de matrículas', 'Consulta tus fichas de matrícula y su registro oficial.') +
    panel(
      'Matrículas',
      table(
        ['N.º de matrícula', 'Periodo', 'Tipo', 'Estado', 'Créditos', 'Ficha'],
        list.map((e) => [
          E(e.id),
          E(e.period),
          E(e.type),
          tag(e.state),
          E(courseCredits(e.courses)),
          enrolled(e)
            ? btn('Descargar PDF', 'download-mat', { cls: 'small', icon: 'download', data: { id: e.id } })
            : btn('Consultar', 'view', { cls: 'small', data: { id: 'RF-EST-010' } }),
        ]),
        'No hay matrículas confirmadas',
        'Puedes iniciar la matrícula cuando esté habilitada.',
      ),
      's12',
      '',
      btn('Realizar matrícula', 'start-mat', { cls: 'small primary', disabled: !canMat(s) || enrolled(enr()) }),
    )
  );
}

function secretaryMat() {
  let list = db.enrollments.filter((e) => e.state !== 'Borrador' && e.period === db.period.id);
  return (
    title('Solicitudes de matrícula', 'Revisión académica y verificación de pago.') +
    '<div class="grid12">' +
    metric('Por revisar', list.filter((x) => x.state === 'Enviada').length, 'Enviadas', 'file', 's4') +
    metric('Observadas', list.filter((x) => x.state === 'Observada').length, 'Subsanación', 'alert', 's4') +
    metric('Aprobadas', list.filter(enrolled).length, 'Confirmadas', 'check', 's4') +
    panel(
      'Bandeja de solicitudes',
      tableSearch('mat') +
        '<div data-table="mat">' +
        table(
          ['Solicitud', 'Estudiante', 'Tipo', 'Pago', 'Estado', 'Acción'],
          list.map((e) => [
            E(e.id),
            E(userName(e.student)),
            E(e.type),
            tag(e.payment),
            tag(e.state),
            btn('Revisar', 'mat-review', { cls: 'small', data: { id: e.id } }),
          ]),
          'No hay solicitudes de este periodo',
        ) +
        '</div>',
      's12',
    ) +
    '</div>'
  );
}

function matReview(id) {
  let e = db.enrollments.find((x) => x.id === id),
    s = sOf(e.student);
  openModal(
    'Revisión de ' + e.id,
    rowsOf({
      Estudiante: s?.name,
      Periodo: e.period,
      Tipo: e.type,
      Pago: e.payment,
      Recibo: e.receipt || '—',
      Estado: e.state,
    }) +
      '<div class="section">' +
      table(
        ['Unidad didáctica', 'Créditos'],
        e.courses.map((id) => [E(courseName(id)), E(course(id).credits)]),
      ) +
      '</div><div class="section">' +
      form(
        'mat-review',
        '<div class="fieldgrid">' +
          input('Decisión', 'decision', 'Aprobar', 'select', {
            options: ['Aprobar', 'Observar', 'Anular'],
            required: true,
          }) +
          input('Observación / motivo', 'reason', e.observation || '', 'textarea') +
          '</div>',
        btn('Cancelar', 'close-modal') +
          btn('Registrar decisión', '', {
            cls: 'primary',
            submit: true,
            disabled: enrolled(e) || e.state === 'Anulada',
          }),
        'data-id="' + E(id) + '"',
      ) +
      '</div>',
  );
}

function courseListPage(id) {
  let s = student(),
    e = enr(),
    list =
      role === DOC
        ? myCourses()
        : id === 'RF-EST-005'
          ? db.offer.filter((c) => inPlan(s, c))
          : enrolled(e)
            ? e.courses.map(course)
            : [];
  return (
    title(
      role === DOC ? 'Unidades asignadas' : id === 'RF-EST-005' ? 'Plan de estudios' : 'Mis unidades didácticas',
      role === DOC
        ? 'Consulta los cursos a tu cargo y su relación de estudiantes.'
        : 'Unidades, créditos y horas del plan aplicable.',
    ) +
    '<div class="grid12">' +
    panel(
      'Unidades didácticas',
      table(
        ['Código', 'Unidad didáctica', 'Ciclo', 'Créditos', 'Horas', 'Sección', 'Acción'],
        list.map((c) => [
          E(c.id),
          E(c.name),
          E(c.cycle),
          E(c.credits),
          E(c.hours),
          E(c.section),
          role === DOC
            ? btn('Ver estudiantes', 'course-students', { cls: 'small', data: { course: c.id } })
            : tag(
                s.passed?.includes(c.id)
                  ? 'Aprobada'
                  : enrolled(e) && e.courses.includes(c.id)
                    ? 'Matriculada'
                    : s.failed.includes(c.id)
                      ? 'Repitencia'
                      : 'Plan',
                'neutral',
              ),
        ]),
        'Sin unidades asignadas',
      ),
      's12',
    ) +
    '</div>'
  );
}

function surveyPage() {
  const s = student();
  return (
    title('Encuesta de Bienestar', 'Consulta su cumplimiento durante el proceso de matrícula.') +
    '<div class="grid12">' +
    panel(
      'Estado de encuesta',
      rowsOf({
        Estudiante: s.name,
        Obligatoriedad: db.settings.surveyRequired ? 'Requisito del periodo' : 'No bloqueante',
        Cumplimiento: s.survey ? 'Registrado' : 'Sin completar',
      }) +
        '<div class="section">' +
        notice('Bienestar Estudiantil registra el cumplimiento de la encuesta institucional.') +
        '</div><div class="formfoot">' +
        '' +
        '</div>',
      's8',
    ) +
    panel('Matrícula', go('Volver a requisitos', 'V-MAT-02', 'secondary'), 's4') +
    '</div>'
  );
}

function servicePage() {
  return (
    title('Servicios institucionales', 'Acceso complementario a los servicios existentes.') +
    '<div class="grid12">' +
    panel(
      'Aula virtual',
      notice('Moodle es un servicio externo de aprendizaje. MiCAMPUS no sincroniza automáticamente sus registros.') +
        '<div class="section"><a class="btn secondary" href="https://iestppampastayacaja.edu.pe/" target="_blank" rel="noopener noreferrer">Consultar acceso institucional ' +
        I('external') +
        '</a></div>',
      's6',
    ) +
    panel(
      'Correo institucional',
      rowsOf({ 'Correo asignado': currentUser().email || '—', Acceso: 'Según credenciales institucionales' }) +
        '<div class="section"><a class="btn secondary" href="https://iestppampastayacaja.edu.pe/" target="_blank" rel="noopener noreferrer">Consultar servicios institucionales ' +
        I('external') +
        '</a></div>',
      's6',
    ) +
    '</div>'
  );
}

function matValid(s, ids) {
  if (!canMat(s)) return 'Los requisitos o el periodo no permiten realizar la matrícula.';
  if (ids.some((id) => !candidateCourses(s).some((c) => c.id === id)))
    return 'La oferta cambió. Revisa el programa y el plan.';
  if (!ids.length) return 'Selecciona al menos una unidad.';
  if (
    ids.some((id) =>
      course(id).prereq?.some(
        (req) =>
          !s.passed?.includes(req) &&
          !db.history.some(
            (h) =>
              db.grades[h.period.id + '|' + req]?.[s.id] &&
              noteValue(db.grades[h.period.id + '|' + req][s.id]) >= db.settings.grade,
          ),
      ),
    )
  )
    return 'Una unidad exige un prerrequisito; Secretaría debe evaluar la situación.';
  if (s.kind === 'primera' && candidateCourses(s).some((c) => !ids.includes(c.id)))
    return 'La primera matrícula corresponde a las unidades precargadas del primer ciclo.';
  if (courseCredits(ids) > db.settings.credits) return 'Superas el máximo de ' + db.settings.credits + ' créditos.';
  if (ids.some((id) => available(course(id)) <= 0)) return 'Una unidad no dispone de vacantes.';
  if (conflicts(ids)) return 'Existen cruces de horario.';
  if (s.failed.some((id) => candidateCourses(s).find((c) => c.id === id) && !ids.includes(id)))
    return 'Prioriza las unidades desaprobadas que están disponibles.';
  return '';
}

function saveMat(send) {
  const s = student(),
    err = matValid(s, matIds);
  if (err) return toast(err, true);
  let e = enr();
  if (e && !['Borrador', 'Anulada', 'Observada'].includes(e.state))
    return toast('Ya existe una solicitud enviada.', true);
  if (!e || e.state === 'Anulada') {
    e = {
      id: 'MAT-' + db.period.id.replace('-', '') + '-' + String(db.enrollments.length + 1).padStart(3, '0'),
      student: s.id,
      period: db.period.id,
      type:
        s.kind === 'primera'
          ? 'Ingresante'
          : s.failed.length
            ? 'Repitencia'
            : db.period.matricula === 'Extemporánea'
              ? 'Extemporánea'
              : 'Regular',
      courses: [],
      section: 'A',
      payment: 'Pendiente',
      amount: db.fees.matricula,
      receipt: '',
      observation: '',
      created: now(),
      confirmed: false,
    };
    db.enrollments.push(e);
  }
  e.courses = matIds.slice();
  e.state = send ? 'Enviada' : 'Borrador';
  e.created = now();
  const b = benefit(s.id);
  e.amount = Math.round(db.fees.matricula * (100 - (b?.discount || 0))) / 100;
  if (e.amount === 0) e.payment = 'Pagado';
  audit(send ? 'Solicitud de matrícula enviada' : 'Borrador de matrícula guardado', e.id);
  toast(send ? 'Solicitud enviada a Secretaría.' : 'Borrador guardado.');
  if (send) setRoute('view', 'V-MAT-11');
  else render();
}

function nextMat(step) {
  matStep = Math.max(0, Math.min(3, step));
  viewId = ['RF-EST-010', 'V-MAT-04', 'V-MAT-05', 'V-MAT-06'][matStep];
  screen = 'view';
  render();
}
