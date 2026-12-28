/* MiCAMPUS 4 · Asistencia, notas, actas, cierre y registro oficial. */
function officialPage() {
  const types = ['Matriculas', 'Horarios', 'Actas'];
  return (
    title('Registro oficial · REGISTRA', 'Control de exportaciones y resultados registrados manualmente.') +
    '<div class="grid12">' +
    panel(
      'Registro por tipo',
      table(
        ['Tipo de carga', 'Información disponible', 'Estado', 'Acción'],
        types.map((t) => [
          t === 'Matriculas' ? 'Matrículas' : t,
          t === 'Matriculas'
            ? db.enrollments.filter((e) => enrolled(e) && e.period === db.period.id).length + ' matrículas'
            : t === 'Horarios'
              ? db.offer.length + ' unidades'
              : db.offer.filter((c) => ['Validada', 'Publicada'].includes(db.acts[db.period.id + '|' + c.id]?.state))
                  .length + ' actas',
          tag(db.official[t]?.state || 'Sin registro'),
          btn('Exportar', 'official-export', { cls: 'small', icon: 'download', data: { type: t } }) +
            ' ' +
            (role === SEC
              ? btn('Registrar resultado', 'official-result', { cls: 'small primary', data: { type: t } })
              : ''),
        ]),
      ),
      's8',
    ) +
    panel(
      'Procedimiento',
      notice(
        'REGISTRA es externo. El archivo descargado es una muestra XLSX de la información del prototipo; la carga y su validación se realizan manualmente.',
      ) +
        '<div class="section">' +
        rowsOf({ Periodo: db.period.id, 'Responsable de carga': 'Secretaría Académica' }) +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function officialResult(type) {
  const o = db.official[type] || {};
  openModal(
    'Resultado de registro · ' + type,
    form(
      'official',
      '<div class="fieldgrid">' +
        input(
          'Resultado',
          'state',
          ['Cargado', 'Rechazado', 'Con diferencias'].includes(o.state) ? o.state : 'Cargado',
          'select',
          { options: ['Cargado', 'Rechazado', 'Con diferencias'], required: true },
        ) +
        input('Referencia o detalle', 'detail', o.detail || '', 'textarea', { required: true, maxlength: 500 }) +
        '</div>',
      btn('Cancelar', 'close-modal') + btn('Registrar resultado', '', { cls: 'primary', submit: true }),
      'data-type="' + E(type) + '"',
    ),
  );
}

function attendancePage(id) {
  let sel = selectedCourse || myCourses()[0]?.id || '',
    c = course(sel);
  let dt = stateTab || today(),
    key = db.period.id + '|' + sel + '|' + dt,
    record = db.attendance[key] || {};
  const list = studentsOf(sel);
  if (role === EST) {
    let e = enr(),
      rows = [];
    for (const [k, a] of Object.entries(db.attendance)) {
      const [p, c, d] = k.split('|');
      if (a[userId])
        rows.push([
          E(p),
          E(courseName(c)),
          E(d),
          tag(
            a[userId] === 'Asistió' ? 'Asistió' : a[userId],
            a[userId] === 'Falta' ? 'alert' : a[userId] === 'Tardanza' ? 'wait' : 'ok',
          ),
        ]);
    }
    const present = rows.filter((a) => a[3].includes('Asistió')).length,
      pct = rows.length ? Math.round((present / rows.length) * 100) : 0;
    return (
      title('Mi asistencia', 'Consulta el registro realizado por tus docentes.') +
      '<div class="grid12">' +
      metric('Sesiones registradas', rows.length, 'Todas las unidades', 'calendar', 's4') +
      metric('Asistencias', present, 'Sesiones presentes', 'check', 's4') +
      metric(
        'Asistencia registrada',
        rows.length ? pct + ' %' : '—',
        'Referencia ' + db.settings.attendance + ' %',
        'chart',
        's4',
      ) +
      panel(
        'Asistencia por sesión',
        table(
          ['Periodo', 'Unidad', 'Fecha', 'Estado'],
          rows,
          'Sin sesiones registradas',
          'El docente debe registrar las sesiones.',
        ),
        's12',
        '',
        go('Justificar inasistencia', 'V-ASI-02', 'secondary small'),
      ) +
      '</div>'
    );
  }
  const courses = myCourses();
  return (
    title('Registro de asistencia', 'Control de sesiones de las unidades asignadas.', tag(db.period.clases)) +
    '<div class="grid12">' +
    panel(
      'Selección de sesión',
      '<div class="fieldgrid">' +
        input('Unidad didáctica', 'course', sel, 'select', {
          options: courses.map((c) => ({ value: c.id, label: c.name })),
          noBlank: true,
        }) +
        input('Fecha de sesión', 'date', dt, 'date') +
        '</div><div class="formfoot">' +
        btn('Consultar sesión', 'attendance-select', { cls: 'secondary' }) +
        '</div>',
      's12',
    ) +
    panel(
      'Lista de matriculados',
      list.length
        ? form(
            'attendance',
            table(
              ['Estudiante', 'Identificador', 'Estado'],
              list.map((s) => [
                E(s.name),
                E(s.id),
                '<select name="att_' +
                  E(s.id) +
                  '" aria-label="Asistencia ' +
                  E(s.name) +
                  '"><option value="">Seleccionar…</option>' +
                  ['Asistió', 'Tardanza', 'Falta', 'Falta justificada']
                    .map((x) => '<option ' + (record[s.id] === x ? 'selected' : '') + '>' + x + '</option>')
                    .join('') +
                  '</select>',
              ]),
            ) +
              (!attendanceOpen(dt)
                ? '<div class="section">' +
                  notice('El registro se habilita durante el desarrollo de clases.') +
                  '</div>'
                : ''),
            btn('Guardar asistencia', '', { cls: 'primary', submit: true, disabled: !attendanceOpen(dt) }),
            'data-course="' + E(sel) + '" data-date="' + E(dt) + '"',
          )
        : empty('No hay estudiantes matriculados', 'La lista se actualiza cuando Secretaría confirma las matrículas.'),
      's8',
    ) +
    panel(
      'Sesión',
      rowsOf({
        Unidad: c.name,
        Fecha: dt,
        Sección: c.section || '—',
        Matriculados: list.length,
        Registro: record && Object.keys(record).length ? 'Guardado' : 'Sin registro',
      }) +
        '<div class="section">' +
        notice('El porcentaje de asistencia es informativo; no genera una sanción automática.') +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function noteValue(g) {
  if (!g || g.u1 === '' || g.u2 === '' || g.u1 == null || g.u2 == null) return '';
  return (
    Math.round(((Number(g.u1) * Number(g.w1 ?? 50) + Number(g.u2) * (100 - Number(g.w1 ?? 50))) / 100) * 100) / 100
  );
}

function gradePage(id) {
  if (role === EST) {
    let list = [];
    for (const [key, g] of Object.entries(db.grades)) {
      let [period, c] = key.split('|');
      let act = db.acts[key];
      if (period === db.period.id && g[userId] && act?.state === 'Publicada') {
        let m = g[userId],
          n = noteValue(m);
        list.push([
          E(period),
          E(courseName(c)),
          E(m.u1),
          E(m.u2),
          E(n),
          tag(Number(n) >= db.settings.grade ? 'Aprobada' : 'Desaprobada'),
        ]);
      }
    }
    const s = student();
    return (
      title('Mis calificaciones', 'Resultados oficiales publicados por Secretaría Académica.') +
      '<div class="grid12">' +
      panel(
        'Calificaciones publicadas',
        list.length
          ? table(['Periodo', 'Unidad didáctica', 'U.E. 1', 'U.E. 2', 'Nota final', 'Resultado'], list)
          : empty(
              'No hay calificaciones publicadas del periodo',
              'Las notas aparecerán al concluir la validación del acta.',
            ),
        's8',
        '',
        list.length && db.period.state !== 'Cerrado' ? go('Solicitar revisión', 'V-TRA-13', 'small secondary') : '',
      ) +
      panel(
        'Historial anterior',
        rowsOf({
          'Último periodo': s.previous.period,
          'Unidades aprobadas': s.previous.approved,
          'Promedio anterior': s.previous.grade || '—',
          'Nota aprobatoria (demo)': db.settings.grade,
        }) +
          '<div class="section">' +
          go('Historial académico', 'RF-EST-009', 'secondary') +
          '</div>',
        's4',
      ) +
      '</div>'
    );
  }
  if (id === 'V-NOT-01') {
    return (
      title('Habilitación del registro de notas', 'Secretaría define el plazo de calificación del periodo.') +
      '<div class="grid12">' +
      panel(
        'Plazo de registro',
        form(
          'note-window',
          '<div class="fieldgrid">' +
            input('Fecha de cierre', 'deadline', db.period.noteDeadline, 'date', { required: true }) +
            input('Estado de registro', 'state', db.period.notas, 'select', {
              options: ['No habilitado', 'Habilitado', 'Cerrado'],
              required: true,
            }) +
            '</div>',
          btn('Guardar configuración', '', { cls: 'primary', submit: true }),
        ),
        's8',
      ) +
      panel(
        'Periodo académico',
        rowsOf({ Periodo: db.period.id, Clases: db.period.clases, 'Registro de notas': db.period.notas }),
        's4',
      ) +
      '</div>'
    );
  }
  const cs = role === DOC ? myCourses() : db.offer,
    sel = selectedCourse || (cs.find((c) => studentsOf(c.id).length) || cs[0])?.id || '',
    key = db.period.id + '|' + sel,
    c = course(sel);
  const list = studentsOf(sel),
    g = db.grades[key] || {},
    act = db.acts[key] || { state: 'Borrador' };
  const isAct = id === 'V-NOT-03' || id === 'RF-SEC-005' || role !== DOC;
  const options =
    '<div class="fieldgrid">' +
    input('Unidad didáctica', 'course', sel, 'select', {
      options: cs.map((x) => ({ value: x.id, label: x.name })),
      noBlank: true,
    }) +
    '</div><div class="formfoot">' +
    btn('Consultar', 'grade-select', { cls: 'secondary' }) +
    '</div>';
  let data;
  if (isAct) {
    const rows = list.map((s) => [
      E(s.name),
      E(s.id),
      E(g[s.id]?.u1 ?? '—'),
      E(g[s.id]?.u2 ?? '—'),
      E(noteValue(g[s.id]) === '' ? '—' : noteValue(g[s.id])),
      g[s.id] && noteValue(g[s.id]) !== ''
        ? tag(noteValue(g[s.id]) >= db.settings.grade ? 'Aprobada' : 'Desaprobada')
        : tag('Sin calificación'),
    ]);
    data =
      table(['Estudiante', 'DNI', 'U.E. 1', 'U.E. 2', 'Final', 'Resultado'], rows, 'Sin matriculados') +
      '<div class="formfoot">' +
      btn('Descargar acta', 'download-act', { cls: 'secondary', icon: 'download', data: { course: sel } }) +
      (role === DOC
        ? btn('Remitir acta', 'act-submit', {
            cls: 'primary',
            disabled:
              !noteOpen() ||
              !list.length ||
              list.some((s) => noteValue(g[s.id]) === '') ||
              ['Remitida', 'Validada', 'Publicada'].includes(act.state),
            data: { course: sel },
          })
        : btn('Validar acta', 'act-validate', {
            cls: 'primary',
            disabled: act.state !== 'Remitida',
            data: { course: sel },
          }) +
          btn('Publicar resultados', 'act-publish', {
            cls: 'primary',
            disabled: act.state !== 'Validada' || db.official.Actas?.state !== 'Cargado',
            data: { course: sel },
          })) +
      '</div>';
  } else {
    const locked = !noteOpen() || ['Remitida', 'Validada', 'Publicada'].includes(act.state);
    data = list.length
      ? form(
          'grades',
          '<div class="fieldgrid">' +
            input('Peso de U.E. 1 (%)', 'weight', g[list[0]?.id]?.w1 ?? 50, 'number', {
              min: 0,
              max: 100,
              required: true,
            }) +
            '<div class="field"><label>Peso restante</label><div class="readonly">U.E. 2 completa el 100 %</div></div></div><div class="section">' +
            table(
              ['Estudiante', 'U.E. 1', 'U.E. 2', 'Promedio guardado'],
              list.map((s) => [
                E(s.name),
                '<input aria-label="Unidad 1 ' +
                  E(s.name) +
                  '" name="u1_' +
                  E(s.id) +
                  '" type="number" min="0" max="20" step=".01" value="' +
                  E(g[s.id]?.u1 ?? '') +
                  '" required ' +
                  (locked ? 'disabled' : '') +
                  '>',
                '<input aria-label="Unidad 2 ' +
                  E(s.name) +
                  '" name="u2_' +
                  E(s.id) +
                  '" type="number" min="0" max="20" step=".01" value="' +
                  E(g[s.id]?.u2 ?? '') +
                  '" required ' +
                  (locked ? 'disabled' : '') +
                  '>',
                E(noteValue(g[s.id]) === '' ? '—' : noteValue(g[s.id])),
              ]),
            ) +
            '</div>' +
            (locked
              ? '<div class="section">' +
                notice(
                  !noteOpen()
                    ? 'Registro fuera del plazo o sin habilitación.'
                    : db.period.notas === 'Habilitado'
                      ? 'Acta remitida o validada: el registro queda en consulta.'
                      : 'Secretaría debe habilitar el registro de notas para este periodo.',
                ) +
                '</div>'
              : ''),
          btn('Guardar calificaciones', '', { cls: 'primary', submit: true, disabled: locked }) +
            go('Revisar acta', 'V-NOT-03', 'secondary'),
          'data-course="' + E(sel) + '"',
        )
      : empty('Sin estudiantes matriculados', 'La oferta debe contar con matrículas confirmadas.');
  }
  return (
    title(
      isAct ? 'Acta de evaluación final' : 'Registro de calificaciones',
      'Unidad y periodo académico.',
      tag(act.state),
    ) +
    '<div class="grid12">' +
    panel('Unidad didáctica', options, 's12') +
    panel(isAct ? 'Resultados del acta' : 'Calificaciones por unidad de evaluación', data, 's8') +
    panel(
      'Control académico',
      rowsOf({
        Periodo: db.period.id,
        Unidad: c.name,
        Registro: db.period.notas,
        'Fecha de cierre': db.period.noteDeadline,
        Matriculados: list.length,
        Acta: act.state,
        'Nota aprobatoria': db.settings.grade,
      }) +
        '<div class="section">' +
        notice(
          isAct
            ? 'La publicación requiere acta validada y registro oficial consignado.'
            : 'Promedio ponderado de demostración. La nota oficial requiere validación del acta.',
        ) +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function closePage() {
  const e = db.enrollments.filter((x) => x.period === db.period.id && x.state !== 'Borrador'),
    mat = e.filter((x) => enrolled(x)),
    pending = e.filter((x) => !['Registrada en REGISTRA', 'Anulada'].includes(x.state));
  let req = [
    ['Matrículas y padrón', !pending.length && (!mat.length || db.official.Matriculas?.state === 'Cargado')],
    ['Horarios oficiales', db.schedule === 'Publicado' && db.official.Horarios?.state === 'Cargado'],
    [
      'Actas consolidadas',
      (!mat.length ||
        db.offer
          .filter((c) => studentsOf(c.id).length)
          .every((c) => db.acts[db.period.id + '|' + c.id]?.state === 'Publicada')) &&
        (!mat.length || db.official.Actas?.state === 'Cargado'),
    ],
    ['Clases finalizadas', db.period.clases === 'Finalizadas'],
  ];
  req.push(['Revisiones y justificaciones atendidas', !pendingAcademic()]);
  let ok = req.every((x) => x[1]);
  return (
    title('Cierre académico', 'Consolidación del periodo ' + db.period.id, tag(db.period.state)) +
    '<div class="grid12">' +
    panel(
      'Verificación de cierre',
      table(
        ['Verificación', 'Resultado'],
        req.map(([t, b]) => [E(t), tag(b ? 'Conforme' : 'Por completar')]),
      ) +
        '<div class="section">' +
        notice(
          ok
            ? 'La información del periodo permite confirmar el cierre.'
            : 'Completa la consolidación antes de confirmar el cierre.',
          ok ? 'good' : 'info',
        ) +
        '</div><div class="formfoot">' +
        (db.period.state === 'Cerrado'
          ? notice('Cierre registrado. TIC prepara el siguiente periodo desde Configuración.', 'good')
          : btn('Confirmar cierre', 'close-period', { cls: 'primary', disabled: !ok })) +
        '</div>',
      's8',
    ) +
    panel(
      'Continuidad',
      rowsOf({
        Periodo: db.period.id,
        Matrículas: mat.length,
        Pendientes: pending.length,
        Clases: db.period.clases,
        Estado: db.period.state,
      }) +
        '<div class="section">' +
        notice(
          'El cierre conserva las cuentas, expedientes y resultados. El siguiente periodo no requiere repetir la inicialización.',
        ) +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function officialRows(t) {
  if (t === 'Matriculas')
    return [
      ['DNI de ejemplo', 'Nombre', 'Periodo', 'Unidades', 'Estado'],
      ...db.enrollments
        .filter((e) => enrolled(e) && e.period === db.period.id)
        .map((e) => [e.student, userName(e.student), e.period, e.courses.map(courseName).join('; '), e.state]),
    ];
  if (t === 'Horarios')
    return [
      ['Unidad', 'Docente', 'Día', 'Bloque', 'Ambiente', 'Sección'],
      ...visibleSchedule().map((c) => [c.name, userName(c.teacher), days[c.day], times[c.slot], c.room, c.section]),
    ];
  return [
    ['Periodo', 'Unidad', 'Estudiante', 'UE1', 'UE2', 'Nota final', 'Acta'],
    ...Object.entries(db.grades)
      .filter(([k]) => k.startsWith(db.period.id + '|') && ['Validada', 'Publicada'].includes(db.acts[k]?.state))
      .flatMap(([k, rec]) =>
        Object.entries(rec).map(([sid, g]) => [
          k.split('|')[0],
          courseName(k.split('|')[1]),
          userName(sid),
          g.u1,
          g.u2,
          noteValue(g),
          db.acts[k]?.state || 'Borrador',
        ]),
      ),
  ];
}

function isCloseReady() {
  const e = db.enrollments.filter((x) => x.period === db.period.id && x.state !== 'Borrador' && x.state !== 'Anulada'),
    m = e.filter(enrolled);
  return (
    !pendingAcademic() &&
    e.every((x) => x.state === 'Registrada en REGISTRA') &&
    (!m.length || db.official.Matriculas?.state === 'Cargado') &&
    db.schedule === 'Publicado' &&
    db.official.Horarios?.state === 'Cargado' &&
    db.period.clases === 'Finalizadas' &&
    (!m.length ||
      (db.official.Actas?.state === 'Cargado' &&
        db.offer
          .filter((c) => studentsOf(c.id).length)
          .every((c) => db.acts[db.period.id + '|' + c.id]?.state === 'Publicada')))
  );
}

function attendanceOpen(dt) {
  let p = db.period;
  return (
    p.state === 'Activo' &&
    p.clases === 'En desarrollo' &&
    inside(dt, p.start, p.end) &&
    dt <= today() &&
    !db.records['V-CFG-04']?.some((x) => x.data.x0 === dt)
  );
}

function pendingAcademic() {
  return (
    db.just.some((j) => j.state === 'Pendiente' && j.key.startsWith(db.period.id + '|')) ||
    db.requests.some((q) => pending(q) && ['V-TRA-13', 'V3-REP-01'].includes(q.view) && q.period === db.period.id)
  );
}

function transcript(s) {
  let rows = Object.entries(db.grades)
    .filter(([k, m]) => m[s.id] && db.acts[k]?.state === 'Publicada')
    .map(([k, m]) => [k.split('|')[0], courseName(k.split('|')[1]), noteValue(m[s.id]), 'Acta publicada']);
  for (let q of db.requests.filter((q) => q.student === s.id && q.recovery && q.state === 'Cerrado'))
    rows.push([q.period, courseName(q.data.x0), q.detail.grade, 'Recuperación']);
  return rows;
}

function dossier(s) {
  return (
    rowsOf({
      Documento: s.id,
      Programa: s.program,
      Plan: s.plan,
      Ciclo: s.cycle,
      Situación: s.situation,
      'Unidades aprobadas': s.previous.approved,
      'Créditos aprobados': s.previous.credits,
      Pendientes: s.failed.map(courseName).join(', ') || 'Ninguna',
    }) +
    table(
      ['Periodo', 'Unidad', 'Nota', 'Fuente'],
      transcript(s).map((r) => r.map(E)),
      'Sin detalle de actas publicadas',
    ) +
    ex('Descargar resumen PDF', 'record', s.id)
  );
}

function recordsPage(id) {
  if (role === EST)
    return (
      title('Historial académico', student().name) +
      grid(
        panel('Récord de estudios', dossier(student()), 's8'),
        panel(
          'Solicitudes',
          grid(
            panel(
              '',
              go('Constancia de notas', 'V-TRA-06', 'secondary') +
                go('Reportar un dato incompleto', 'V-TRA-09', 'ghost'),
            ),
          ),
          's4',
        ),
      )
    );
  let done = id === 'RF-SEC-008',
    read = id === 'RF-EST-009';
  return (
    title(
      labelOf(id),
      done
        ? 'Verifica el cumplimiento del plan antes de registrar un egreso.'
        : 'Consulta la trayectoria por estudiante.',
    ) +
    panel(
      'Estudiantes',
      tableSearch('hist') +
        '<div data-table="hist">' +
        table(
          ['Estudiante', 'Plan', 'Ciclo', 'Situación', ...(read ? ['Actas publicadas'] : []), 'Acción'],
          db.students
            .filter((s) => !done || s.cycle === 6 || s.kind === 'egreso')
            .map((s) => [
              E(s.name),
              E(s.plan),
              s.cycle,
              tag(s.situation),
              ...(read ? [transcript(s).length] : []),
              ex(
                read ? 'Historial' : done ? 'Verificar egreso' : 'Revisar expediente',
                read ? 'hist' : done ? 'graduate' : 'dossier',
                s.id,
              ),
            ]),
        ) +
        '</div>',
    )
  );
}

function canGraduate(s) {
  return (
    s.kind !== 'egreso' &&
    s.cycle === 6 &&
    !s.failed.length &&
    s.docs &&
    s.academic &&
    s.previous.units > 0 &&
    s.previous.approved === s.previous.units &&
    s.previous.credits >= s.previous.total &&
    db.offer.filter((c) => inPlan(s, c)).every((c) => s.passed?.includes(c.id)) &&
    !db.requests.some((q) => q.student === s.id && pending(q) && q.view === 'V-TRA-13')
  );
}

function justPage() {
  let rows = db.just.filter((q) => role === COORD || q.student === userId),
    miss = Object.keys(db.attendance).filter(
      (k) =>
        k.startsWith(db.period.id + '|') &&
        db.attendance[k][userId] === 'Falta' &&
        !rows.some((q) => q.key === k && q.state !== 'Rechazada'),
    );
  return (
    title(labelOf(viewId), 'Cada solicitud corresponde a una falta registrada por el docente.') +
    grid(
      role === EST
        ? panel(
            'Nueva solicitud',
            miss.length && db.period.state !== 'Cerrado'
              ? sheet(
                  'just',
                  pick(
                    'Sesión',
                    'key',
                    miss.map((k) => ({ value: k, label: courseName(k.split('|')[1]) + ' · ' + k.split('|')[2] })),
                  ) +
                    req('Motivo', 'reason', '', 'textarea') +
                    input('Sustento', 'proof', '', 'file'),
                  'Enviar justificación',
                )
              : empty('Sin faltas por justificar', 'Consulta el registro de asistencia.'),
            's5',
          )
        : '',
      panel(
        'Solicitudes',
        table(
          ['Estudiante', 'Unidad', 'Fecha', 'Motivo', 'Resultado', 'Acción'],
          rows.map((q) => [
            E(userName(q.student)),
            E(courseName(q.key.split('|')[1])),
            E(q.key.split('|')[2]),
            E(q.reason),
            tag(q.state),
            role === COORD && q.state === 'Pendiente' ? ex('Revisar', 'just', q.id) : E(q.reply || '—'),
          ]),
        ),
        role === EST ? 's7' : 's12',
      ),
    )
  );
}

function gradeError() {
  return db.period.state === 'Cerrado' || !noteOpen();
}
