/* MiCAMPUS 4 · Plan de estudios, carga y horarios. */
function curriculumForm(id) {
  let c = db.offer.find((x) => x.id === id) || {
    id: '',
    name: '',
    cycle: 1,
    module: 1,
    type: 'Específica',
    theory: 2,
    practice: 2,
    credits: 3,
    prereq: [],
  };
  openModal(
    id === 'new' ? 'Registrar unidad del plan' : 'Editar unidad del plan',
    form(
      'curriculum',
      '<div class="fieldgrid">' +
        pick('Programa', 'program', db.programs, c.program || db.programs[0]) +
        pick('Versión del plan', 'plan', [...new Set(db.plans.map((x) => x.name))], c.plan || db.planVersion?.name) +
        input('Código de unidad', 'id', c.id, 'text', { required: true, maxlength: 15 }) +
        input('Denominación oficial', 'name', c.name, 'text', { required: true, maxlength: 120 }) +
        input('Módulo', 'module', c.module || 1, 'number', { required: true, min: 1, max: 6 }) +
        input('Ciclo', 'cycle', c.cycle, 'number', { required: true, min: 1, max: 6 }) +
        input('Tipo', 'type', c.type || 'Específica', 'select', {
          options: ['Específica', 'Empleabilidad', 'EFSRT'],
          required: true,
        }) +
        input('Horas teóricas', 'theory', c.theory ?? 2, 'number', { required: true, min: 0, max: 400 }) +
        input('Horas prácticas', 'practice', c.practice ?? 2, 'number', { required: true, min: 0, max: 400 }) +
        input('Créditos', 'credits', c.credits, 'number', { required: true, min: 1, max: 20 }) +
        input('Prerrequisito (cuando corresponda)', 'prerequisite', c.prereq?.[0] || '', 'select', {
          options: db.offer.filter((x) => x.id !== id).map((x) => ({ value: x.id, label: x.name })),
        }) +
        '</div>',
      btn('Cancelar', 'close-modal') + btn('Guardar unidad del plan', '', { cls: 'primary', submit: true }),
      'data-id="' + E(id) + '"',
    ),
  );
}

function versionForm() {
  let x = {};
  openModal(
    'Datos de la versión',
    form(
      'plan-version',
      '<div class="fieldgrid">' +
        input('Programa de estudios', 'program', x.program || db.programs[0] || '', 'select', {
          required: true,
          options: db.programs,
        }) +
        input('Nombre de la versión', 'name', x.name || '', 'text', { required: true, maxlength: 30 }) +
        input('Documento de aprobación', 'document', '', 'file', {
          accept: '.pdf,.jpg,.jpeg,.png',
          required: !x.document,
        }) +
        input('Vigencia desde', 'from', x.from || +db.period.id.slice(0, 4) || 2026, 'number', {
          required: true,
          min: 2000,
          max: 2099,
        }) +
        input('Vigencia hasta', 'to', x.to || (+db.period.id.slice(0, 4) || 2026) + 2, 'number', {
          required: true,
          min: 2000,
          max: 2099,
        }) +
        input('Cohorte', 'cohort', x.cohort || db.period.id, 'text', { required: true, pattern: '[0-9]{4}-[12]' }) +
        '</div>',
      btn('Cancelar', 'close-modal') + btn('Guardar versión', '', { cls: 'primary', submit: true }),
    ),
  );
}

function planPage(id) {
  if (id === 'RF-PLA-001')
    return (
      title('Programas de estudios', 'Catálogo de programas institucionales.') +
      '<div class="grid12">' +
      panel(
        'Programas',
        table(
          ['Programa', 'Estado'],
          db.programs.map((x) => [E(x), tag('Activo')]),
        ),
        's7',
      ) +
      panel(
        'Registrar programa',
        form(
          'program',
          '<div class="fieldgrid">' +
            input('Nombre del programa', 'name', '', 'text', { required: true, wide: true }) +
            '</div>',
          btn('Registrar', '', { cls: 'primary', submit: true }),
        ),
        's5',
      ) +
      '</div>'
    );
  if (id === 'V-PLA-01' || id === 'RF-PLA-005' || id === 'RF-PLA-002' || id === 'RF-PLA-004' || id === 'RF-PLA-006') {
    const canEdit = role === UA,
      canApprove = role === DIR;
    return (
      title(
        id === 'V-PLA-01' ? 'Revisión del plan de estudios' : 'Plan de estudios',
        'Versiones, estructura curricular y aprobación.',
      ) +
      '<div class="grid12">' +
      panel(
        'Plan aplicable',
        rowsOf({
          Programa: db.programs[0] || 'Sin programa',
          Versión:
            db.planVersion?.name || (db.configured && db.offer.length ? 'Plan 2024 / 2026 (demo)' : 'Sin versión'),
          Periodo: db.period.id || '—',
          Estado: db.plan,
        }) +
          (canEdit
            ? '<div class="formfoot">' +
              btn('Registrar versión', 'plan-version') +
              btn('Validar y remitir', 'plan-submit', { cls: 'primary', disabled: !db.programs.length }) +
              '</div>'
            : canApprove
              ? '<div class="formfoot">' +
                btn('Observar', 'plan-observe', { cls: 'secondary' }) +
                btn('Aprobar plan', 'plan-approve', { cls: 'primary', disabled: db.plan !== 'En revisión' }) +
                '</div>'
              : ''),
        's6',
      ) +
      panel(
        'Estructura curricular',
        table(
          ['Código', 'Unidad', 'Créditos', 'Ciclo', ...(canEdit ? ['Acción'] : [])],
          db.offer.map((c) => [
            E(c.id),
            E(c.name),
            E(c.credits),
            E(c.cycle),
            ...(canEdit ? [btn('Editar', 'curriculum-edit', { cls: 'small', data: { id: c.id } })] : []),
          ]),
          'Sin unidades en el plan',
        ) +
          (canEdit
            ? '<div class="formfoot">' +
              btn('Añadir unidad al plan', 'curriculum-edit', { cls: 'primary', icon: 'plus', data: { id: 'new' } }) +
              '</div>'
            : ''),
        's6',
      ) +
      '</div>'
    );
  }
  return null;
}

function schedulePage(id) {
  const courses =
    role === DOC ? myCourses() : role === EST ? (enrolled(enr()) ? enr().courses.map(course) : []) : db.offer;
  const viewOnly = role === DOC || role === EST,
    canEdit = [COORD, JUA].includes(role) && ['RF-HOR-003', 'V-HOR-01'].includes(id),
    canApprove = role === JUA && id === 'RF-HOR-004',
    canPublish = role === JUA && id === 'RF-HOR-005';
  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
  const hours = ['08:00–09:30', '09:45–11:15', '11:30–13:00'];
  const grid =
    '<div class="tablewrap" style="border:0"><div class="schedule-grid"><div class="day">Hora</div>' +
    days.map((d) => '<div class="day">' + d + '</div>').join('') +
    hours
      .map(
        (h, i) =>
          '<div class="hour">' +
          h +
          '</div>' +
          days
            .map((d, j) => {
              let list = courses.filter((c) => c.day === j && c.slot === i);
              return (
                '<div class="slot ' +
                (list.length ? 'filled' : '') +
                '">' +
                list
                  .map(
                    (c) =>
                      '<b>' +
                      E(c.name) +
                      '</b><div>' +
                      E(c.room) +
                      ' · Sec. ' +
                      E(c.section) +
                      '</div><div>' +
                      E(userName(c.teacher)) +
                      '</div>',
                  )
                  .join('') +
                '</div>'
              );
            })
            .join(''),
      )
      .join('') +
    '</div></div>';
  if (viewOnly && role === EST && !enrolled(enr()))
    return (
      title('Horario y docentes', 'Consulta el horario de las unidades matriculadas.') +
      panel(
        'Horario del periodo',
        empty(
          'Aún no tienes una matrícula confirmada',
          'Consulta el estado de tu matrícula.',
          go('Ver matrícula', 'RF-EST-010', 'primary'),
        ),
        's12',
      )
    );
  return (
    title(
      role === EST ? 'Horario y docentes' : role === DOC ? 'Horario de clases' : labelOf(id),
      'Horario del periodo ' + (db.period.id || 'sin crear'),
      tag(db.schedule),
    ) +
    '<div class="grid12">' +
    panel(
      'Horario semanal',
      grid,
      's12',
      '',
      btn('Descargar horario', 'export-schedule', { cls: 'small', icon: 'download' }),
    ) +
    (!viewOnly
      ? panel(
          'Unidades y distribución',
          table(
            ['Unidad didáctica', 'Docente', 'Ambiente', 'Día', 'Créditos', 'Acción'],
            db.offer.map((c) => [
              E(c.name),
              E(userName(c.teacher)),
              E(c.room),
              E(days[c.day] || '—'),
              E(c.credits),
              canEdit
                ? btn('Asignar horario', 'course-edit', { cls: 'small', data: { id: c.id } })
                : tag(c.teacher && c.room ? 'Asignada' : 'Por programar'),
            ]),
            'No hay oferta todavía',
          ) +
            '<div class="formfoot">' +
            (canEdit
              ? btn('Validar y remitir', 'schedule-submit', { cls: 'secondary', disabled: !db.offer.length })
              : '') +
            (canApprove
              ? btn('Aprobar', 'schedule-approve', { cls: 'primary', disabled: db.schedule !== 'En revisión' })
              : '') +
            (canPublish
              ? btn('Publicar', 'schedule-publish', { cls: 'primary', disabled: db.schedule !== 'Aprobado' })
              : '') +
            '</div>',
          's12',
        )
      : role === DOC
        ? panel(
            'Observaciones al horario',
            form(
              'availability',
              '<div class="fieldgrid">' +
                input('Disponibilidad / propuesta', 'detail', db.availability[userId] || '', 'textarea', {
                  required: true,
                }) +
                '</div>',
              btn('Comunicar observación', '', { cls: 'primary', submit: true }),
            ),
            's12',
          )
        : '') +
    '</div>'
  );
}

function courseForm(id) {
  let c = db.offer.find((x) => x.id === id) || {
    id: 'UD-' + (100 + db.offer.length + 1),
    name: '',
    cycle: 1,
    credits: 3,
    hours: 4,
    section: 'A',
    day: 0,
    slot: 0,
    room: '',
    cap: 30,
    teacher: '',
  };
  openModal(
    id === 'new' ? 'Registrar unidad' : 'Editar unidad y horario',
    form(
      'course',
      '<div class="fieldgrid">' +
        input('Código', 'id', c.id, 'text', { required: true }) +
        input('Unidad didáctica', 'name', c.name, 'text', { required: true }) +
        input('Ciclo', 'cycle', c.cycle, 'number', { required: true, min: 1, max: 6 }) +
        input('Créditos', 'credits', c.credits, 'number', { required: true, min: 1, max: 20 }) +
        input('Horas', 'hours', c.hours, 'number', { required: true, min: 1, max: 800 }) +
        input('Sección', 'section', c.section, 'text', { required: true }) +
        input('Docente asignado', 'teacher', c.teacher, 'select', {
          options: db.accounts.filter((a) => a.roles.includes(DOC)).map((a) => ({ value: a.id, label: a.name })),
          required: true,
        }) +
        input('Ambiente', 'room', c.room, 'text', { required: true }) +
        input('Día', 'day', c.day, 'select', {
          options: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'].map((x, i) => ({
            value: String(i),
            label: x,
          })),
          required: true,
        }) +
        input('Horario', 'slot', c.slot, 'select', {
          options: ['08:00–09:30', '09:45–11:15', '11:30–13:00'].map((x, i) => ({ value: String(i), label: x })),
          required: true,
        }) +
        input('Vacantes', 'cap', c.cap, 'number', { required: true, min: 1, max: 100 }) +
        '</div>',
      btn('Cancelar', 'close-modal') + btn('Guardar unidad', '', { cls: 'primary', submit: true }),
      'data-id="' + E(id) + '"',
    ),
  );
}

function collisions() {
  return db.offer.some((c, i) =>
    db.offer
      .slice(i + 1)
      .some((o) => c.day === o.day && c.slot === o.slot && (c.teacher === o.teacher || c.room === o.room)),
  );
}

function visibleSchedule() {
  return role === EST ? (enrolled(enr()) ? enr().courses.map(course) : []) : role === DOC ? myCourses() : db.offer;
}

function planCheck() {
  return (
    db.programs.length &&
    db.plans.length &&
    db.offer.length &&
    db.offer.every(
      (c) =>
        db.plans.some((p) => c.program === p.program && c.plan === p.name) &&
        c.credits > 0 &&
        c.hours > 0 &&
        c.prereq.every((x) => db.offer.some((o) => o.id === x && o.program === c.program && o.cycle < c.cycle)),
    )
  );
}

function curriculumPage(id) {
  let rows = table(
    ['Código', 'Unidad', 'Programa', 'Plan', 'Ciclo', 'Créditos', 'Acción'],
    db.offer.map((c) => [
      E(c.id),
      E(c.name),
      E(c.program),
      E(c.plan),
      c.cycle,
      c.credits,
      id === 'RF-PLA-004'
        ? btn('Editar', 'curriculum-edit', { cls: 'small', data: { id: c.id } })
        : tag(c.hours + ' h', 'neutral'),
    ]),
  );
  if (id === 'RF-PLA-002')
    return (
      title(
        'Versiones del plan de estudios',
        'Registra la vigencia y cohorte de cada programa.',
        btn('Registrar versión', 'plan-version', { cls: 'primary' }),
      ) +
      panel(
        'Planes',
        table(
          ['Programa', 'Versión', 'Desde', 'Hasta', 'Cohorte'],
          db.plans.map((p) => [p.program, p.name, p.from || '—', p.to || '—', p.cohort || '—'].map(E)),
        ),
      )
    );
  if (id === 'RF-PLA-004')
    return (
      title(
        'Unidades didácticas y EFSRT',
        'Estructura curricular por programa y versión.',
        btn('Añadir unidad', 'curriculum-edit', { cls: 'primary', data: { id: 'new' } }),
      ) + panel('Malla curricular', rows)
    );
  if (id === 'RF-PLA-005')
    return (
      title('Validación del plan', 'Comprueba la estructura antes de remitirla a Dirección.') +
      grid(
        panel(
          'Consistencia',
          rowsOf({
            Programas: db.programs.length,
            Versiones: db.plans.length,
            Unidades: db.offer.length,
            Estado: db.plan,
          }) +
            notice(
              planCheck()
                ? 'Los códigos, créditos, horas y prerrequisitos son consistentes.'
                : 'Revisa programa, versión, unidades, horas y prerrequisitos.',
              planCheck() ? 'good' : 'info',
            ) +
            btn('Remitir a Dirección', 'plan-submit', {
              cls: 'primary',
              disabled: !planCheck() || (db.plan !== 'Borrador' && db.plan !== 'Observado'),
            }),
          's5',
        ),
        panel('Unidades', rows, 's7'),
      )
    );
  return (
    title(
      'Consulta de planes',
      'Intercambio local de la malla curricular.',
      ex('Exportar plan JSON', 'plan-export', '', 'secondary'),
    ) +
    grid(
      panel('Unidades registradas', rows),
      role === UA
        ? panel(
            'Importar plan',
            sheet(
              'import',
              req('Archivo JSON exportado de MiCAMPUS', 'file', '', 'file', { accept: '.json' }),
              'Importar unidades nuevas',
            ),
          )
        : '',
    )
  );
}

function scheduleExtra(id) {
  if (id === 'RF-HOR-001')
    return (
      title('Lineamientos de programación', db.period.id) +
      grid(
        panel(
          'Fechas y criterios',
          sheet(
            'guides',
            req('Inicio', 'from', db.guide?.from, 'date') +
              req('Fecha límite', 'to', db.guide?.to, 'date') +
              req('Indicaciones para Coordinación', 'text', db.guide?.text, 'textarea'),
            'Comunicar lineamientos',
          ),
          's7',
        ),
        panel(
          'Última comunicación',
          db.guide
            ? rowsOf({ Responsable: db.guide.owner, Fecha: db.guide.date })
            : empty('Sin comunicaciones', 'Registra los criterios del periodo.'),
          's5',
        ),
      )
    );
  if (id === 'RF-HOR-002')
    return (
      title(
        'Distribución de carga docente',
        db.guide?.text || 'Consulta la disponibilidad antes de asignar unidades.',
      ) +
      grid(
        panel(
          'Unidades',
          table(
            ['Unidad', 'Docente', 'Horas', 'Acción'],
            db.offer.map((c) => [E(c.name), E(userName(c.teacher)), c.hours, ex('Asignar', 'assign', c.id)]),
          ),
          's8',
        ),
        panel('Disponibilidad', availabilityList(), 's4'),
      )
    );
  if (id === 'RF-HOR-006')
    return (
      title('Cambios y recuperación de sesiones', 'Registra el motivo y conserva el historial del horario.') +
      grid(
        panel(
          'Nueva modificación',
          sheet(
            'change',
            pick('Unidad', 'unit', options(db.offer)) +
              pick('Tipo', 'kind', ['Cambio de horario', 'Recuperación de sesión']) +
              req('Fecha de aplicación', 'day', '', 'date') +
              pick('Día', 'dow', days) +
              pick('Franja', 'slot', times) +
              req('Aula', 'room') +
              req('Motivo', 'reason', '', 'textarea'),
            'Registrar cambio',
          ),
          's5',
        ),
        panel('Historial de cambios', changes(), 's7'),
      )
    );
  if (id === 'RF-DOC-004')
    return (
      title('Disponibilidad docente', db.guide?.text || 'Programación del periodo') +
      panel(
        'Disponibilidad y observaciones',
        role === DOC
          ? form(
              'availability',
              req('Días, horarios y ajustes solicitados', 'detail', db.availability[userId], 'textarea'),
              send('Comunicar a Coordinación'),
            )
          : availabilityList(),
      )
    );
  return (
    schedulePage(id) +
    (id === 'RF-HOR-004' && role === JUA && db.schedule === 'En revisión'
      ? ex('Devolver con observaciones', 'return-schedule', '', 'secondary')
      : '') +
    panel('Cambios y recuperación de sesiones', changes())
  );
}

function changes() {
  return table(
    ['Unidad', 'Tipo', 'Fecha', 'Horario', 'Motivo'],
    db.changes
      .filter((x) => x.period === db.period.id && visibleSchedule().some((c) => c.id === x.unit))
      .map((x) => [courseName(x.unit), x.kind, x.day, x.dow + ' ' + x.slot + ' · ' + x.room, x.reason].map(E)),
  );
}

function availabilityList() {
  return table(
    ['Docente', 'Disponibilidad'],
    db.accounts
      .filter((a) => enabledRole(a, DOC))
      .map((a) => [E(a.name), E(db.availability[a.id] || 'Sin observaciones')]),
  );
}

async function importPlan(file, err) {
  try {
    let d = JSON.parse(await file.text());
    if (
      !Array.isArray(d.offer) ||
      !Array.isArray(d.plans) ||
      !d.plans.every((x) => typeof x.name === 'string' && typeof x.program === 'string') ||
      !d.offer.every(
        (c) =>
          typeof c.id === 'string' &&
          typeof c.name === 'string' &&
          c.credits > 0 &&
          c.cycle >= 1 &&
          c.cycle <= 6 &&
          Array.isArray(c.prereq) &&
          d.plans.some((p) => p.program === c.program && p.name === c.plan),
      )
    )
      throw Error();
    let added = d.offer.filter((c) => !db.offer.some((x) => x.id === c.id));
    if (!added.length) return err('El plan no contiene unidades nuevas.');
    if (new Set(added.map((c) => c.id)).size !== added.length) throw Error();
    for (let p of d.plans) {
      if (!db.programs.includes(p.program)) db.programs.push(p.program);
      if (!db.plans.some((x) => x.name === p.name && x.program === p.program))
        db.plans.push({ name: p.name, program: p.program });
    }
    db.offer.push(
      ...added.map((c) => ({
        id: c.id,
        name: c.name,
        cycle: +c.cycle,
        credits: +c.credits,
        hours: +c.hours || 1,
        section: 'A',
        plan: c.plan,
        program: c.program,
        prereq: c.prereq,
        teacher: '',
        day: -1,
        slot: -1,
        room: '',
        cap: 30,
      })),
    );
    db.plan = 'Borrador';
    db.schedule = 'Borrador';
    succeed('Malla importada. Revisa y valida la propuesta.');
  } catch {
    return err('Selecciona un archivo de plan válido de MiCAMPUS.');
  }
}
