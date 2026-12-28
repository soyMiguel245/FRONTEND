/* MiCAMPUS 4 · Expedientes, decisiones y operaciones de cada área. */
function catalogPage() {
  let s = student();
  return (
    title(
      'Mis trámites',
      'Selecciona el trámite, completa una solicitud y consulta su seguimiento.',
      go('Historial de trámites', 'V-EXP-02', 'secondary'),
    ) +
    '<div class="grid12">' +
    Object.keys(DATA.caseRoutes)
      .filter((k) => canView(k))
      .map((id) => {
        let v = V[id];
        return (
          '<div class="s4">' +
          navTile(
            v.title.replace('Solicitar · ', ''),
            id,
            id === 'V-TRA-01' ? 'wallet' : id === 'V-TRA-15' ? 'cap' : 'file',
            DATA.caseRoutes[id][2] ? 'Solicitud con pago presencial según concepto' : 'Solicitud institucional',
          ) +
          '</div>'
        );
      })
      .join('') +
    '</div>'
  );
}

function methodFields(v, values = {}, editable = true) {
  return (
    '<div class="fieldgrid">' +
    v.fields
      .map((f, i) => {
        let key = 'x' + i,
          fmt = f.format || '',
          val = values[key] ?? '',
          ty = normalize(f.type),
          req = f.required === 'Sí' || f.required === 'Según fuente';
        if (editable && i === 0 && ['RF-TRA-002', 'V-TRA-16'].includes(v.id))
          return pick('Tipo de trámite', key, [
            'Solicitud general',
            ...(db.records['RF-TRA-001'] || []).map((t) => t.data.x0),
          ]);
        if (editable && i === 1 && v.id === 'RF-TRA-002')
          return input('Solicitante', key, currentUser().name, 'readonly');
        if (editable && i === 1 && v.id === 'V-TRA-13') return pick('Evaluación', key, ['U.E. 1', 'U.E. 2']);
        if (editable && i === 0 && ['V-TRA-13', 'V-TRA-14'].includes(v.id))
          return pick('Unidad didáctica', key, options(eligibleRequest(v.id)), val);
        const label = f.label,
          readonly = ['Lectura', 'Automático'].includes(f.required) || !editable;
        let opts = {
          required: req && !readonly,
          help: fmt && fmt.length < 140 ? fmt : '',
          wide: /motivo|descripcion|observacion|detalle|direccion|sustento/i.test(normalize(label)),
        };
        if (readonly)
          return input(label, key, val || inferValue(label), 'readonly', { help: opts.help, wide: opts.wide });
        if (/archivo|documento.*pdf/.test(ty))
          return input(label, key, '', 'file', {
            ...opts,
            required: false,
            accept: '.pdf,.jpg,.jpeg,.png,.xlsx,.docx',
          });
        if (/fecha/.test(ty) && !ty.includes('texto')) return input(label, key, val, 'date', opts);
        if (/correo/.test(ty)) return input(label, key, val, 'email', opts);
        if (/casilla/.test(ty)) return input(label, key, !!val, 'check', { wide: true });
        if (/lista/.test(ty) && !ty.includes('registros')) {
          let parts = fmt
            .split(/\s+\/\s+|;\s*/)
            .filter((x) => x && x.length < 60 && !/solo con|según|catalogo|catálogo|máximo|obligatorio/i.test(x));
          if (/programa/i.test(label)) parts = db.programs;
          else if (/periodo/i.test(label))
            parts = [db.period.id, ...db.history.map((x) => x.period.id)].filter(Boolean);
          else if (/unidad didáctica|\bud\b/i.test(label)) parts = db.offer.map((c) => c.name);
          else if (/cargo|rol/i.test(label)) parts = ROLES;
          if (parts.length > 1) return input(label, key, val, 'select', { ...opts, options: parts });
        }
        if (/num[eé]rico|numérico/.test(ty) && !/dni|celular|codigo|código|recibo|tel[eé]fono/i.test(label))
          return input(label, key, val, 'number', {
            ...opts,
            step: /decimal|nota|promedio|importe|monto/i.test(ty + ' ' + label) ? '.01' : '1',
            min: 0,
          });
        if (/dni/.test(normalize(label))) opts.pattern = '[0-9]{8}';
        if (/motivo|observaci[oó]n|detalle|descripci[oó]n/i.test(label))
          return input(label, key, val, 'textarea', opts);
        return input(label, key, val, 'text', opts);
      })
      .join('') +
    '</div>'
  );
}

function inferValue(label) {
  let l = normalize(label),
    s = student(),
    a = currentUser();
  if (/periodo/.test(l)) return db.period.id;
  if (/dni|identificador|usuario/.test(l)) return a.id;
  if (/docente|trabajador|responsable|persona|solicitante|nombre/.test(l)) return a.name;
  if (/estudiante|alumno/.test(l)) return s.name;
  if (/programa/.test(l)) return s.program || db.programs[0];
  if (/plan/.test(l)) return s.plan;
  if (/ciclo/.test(l)) return s.cycle;
  if (/fecha/.test(l)) return today();
  if (/correo/.test(l)) return a.email;
  if (/situacion/.test(l)) return s.situation;
  if (/estado/.test(l)) return enr()?.state || db.period.state;
  if (/credito/.test(l)) return s.previous?.credits ?? '';
  return '—';
}

function requestForm(id) {
  const v = V[id],
    s = student(),
    route = DATA.caseRoutes[id];
  return (
    title(
      v.title.replace('Solicitar · ', 'Solicitar '),
      'Registra una solicitud en tu expediente institucional.',
      go('Volver a trámites', 'V-EXP-01', 'ghost'),
    ) +
    '<div class="grid12">' +
    panel(
      'Datos de la solicitud',
      form(
        'request',
        requestFields(v),
        btn('Cancelar', 'view', { data: { id: 'V-EXP-01' } }) +
          btn('Enviar solicitud', '', { cls: 'primary', submit: true }),
        'data-id="' + E(id) + '"',
      ),
      's8',
    ) +
    panel(
      'Seguimiento',
      rowsOf({
        Solicitante: s.name,
        Periodo: db.period.id,
        'Área inicial': route[1][0],
        Pago: route[2] ? 'Presencial cuando corresponda' : 'Según la evaluación',
      }) +
        '<div class="section">' +
        notice(
          'La solicitud queda registrada con un número de expediente. Puedes consultar su estado y subsanar observaciones.',
        ) +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function caseDetail(id) {
  let q = db.requests.find((q) => q.id === id);
  if (!q) return toast('Expediente no disponible.', true);
  let v = V[q.view];
  let showStudent = q.student === userId && (role === EST || q.staff),
    canDecide = q.owner === role && role !== EST && !['Cerrado', 'Rechazado', 'Observado'].includes(q.state);
  let decisionFields =
    input('Decisión', 'decision', 'Aceptar', 'select', {
      options: ['Aceptar', 'Observar', 'Rechazar'],
      required: true,
    }) +
    input('Motivo, sustento o respuesta', 'reason', '', 'textarea', { required: true }) +
    (q.view === 'V-TRA-01'
      ? input('Porcentaje de beneficio', 'discount', 0, 'number', { min: 0, max: 100, required: true })
      : '') +
    input('Fecha límite (si se observa)', 'deadline', '', 'date');
  let body =
    rowsOf({
      Expediente: q.id,
      Trámite: q.title,
      Solicitante: userName(q.student),
      Responsable: q.owner,
      Estado: q.state,
      Pago: q.requiresPay ? q.payment || 'Pendiente' : 'No aplica',
    }) +
    '<div class="fieldset"><h3>Datos y documentos presentados</h3>' +
    methodFields(v, q.data, false) +
    rowsOf(q.detail || {}) +
    '</div><div class="fieldset"><h3>Historial de atención</h3><div class="list">' +
    q.history
      .map(
        (h) =>
          '<div class="listrow"><div><b>' +
          E(h.action) +
          '</b><p>' +
          E(h.role + ' · ' + h.date) +
          '</p><p>' +
          E(h.detail || '') +
          '</p></div></div>',
      )
      .join('') +
    '</div></div>';
  if (showStudent && q.state === 'Observado')
    body +=
      '<div class="fieldset">' +
      form(
        'subsanar-request',
        '<div class="fieldgrid">' +
          input('Subsanación', 'reason', '', 'textarea', { required: true }) +
          input('Documento corregido', 'proof', '', 'file', { accept: '.pdf,.png,.jpg' }) +
          '</div>',
        btn('Reenviar', '', { cls: 'primary', submit: true }),
        'data-id="' + E(q.id) + '"',
      ) +
      '</div>';
  if (canDecide) {
    if (role === CAJA && q.requiresPay && q.payment !== 'Pagado') {
      body +=
        '<div class="section">' +
        notice('El expediente requiere verificar el pago presencial.') +
        btn('Ir a caja', 'view', { cls: 'primary', data: { id: 'RF-CAJ-003' } }) +
        '</div>';
    } else
      body +=
        '<div class="fieldset">' +
        form(
          'case-decision',
          '<div class="fieldgrid">' + decisionFields + decisionExtra(q) + '</div>',
          btn('Registrar decisión', '', { cls: 'primary', submit: true }),
          'data-id="' + E(q.id) + '"',
        ) +
        '</div>';
  }
  if (['Cerrado', 'Aprobado'].includes(q.state))
    body +=
      '<div class="formfoot">' +
      btn('Descargar constancia de atención', 'download-case', {
        cls: 'secondary',
        icon: 'download',
        data: { id: q.id },
      }) +
      '</div>';
  openModal('Expediente ' + q.id, body, btn('Cerrar', 'close-modal'));
}

function genericMode(v) {
  let t = normalize(v.title);
  return /^(consultar|mostrar|acceder|visualizar)/.test(t) &&
    !v.actions.some((a) => /guardar|crear|registrar|actualizar|solicitar|enviar/i.test(a))
    ? 'read'
    : /^(gestionar|mantener|revisar|validar|custodiar|atender|registrar decisi[oó]n)/.test(t)
      ? 'manage'
      : 'form';
}

function operationalTitle(v) {
  return labelOf(v.id);
}

function safeDescription(v) {
  if (['V-NOT-02', 'V-ASI-01', 'V-CIE-01', 'V-MAT-03', 'RF-DOC-009', 'RF-USU-002'].includes(v.id)) return v.desc;
  let d = v.desc || '';
  if (
    /por confirmar|pendiente de valida|no se asume|suposici[oó]n|no se inventa|TO-BE|backlog|fuente|documentaci[oó]n recopilada/i.test(
      d,
    )
  )
    return '';
  return d;
}

function genericPage(id, compact = false) {
  const v = V[id];
  if (!v) return empty('Vista no disponible');
  const mode = genericMode(v),
    records = db.records[id] || [],
    last = records.at(-1),
    desc = safeDescription(v);
  let actions = (v.actions || []).filter((a) => !/^¿|^cerrar sesión|^iniciar sesión|^continuar$/i.test(a));
  if (!actions.length && mode !== 'read') actions = ['Guardar'];
  const rowActions = actions
    .map((a, i) =>
      btn(a, 'generic-action', {
        cls: i === actions.length - 1 ? 'primary' : 'secondary',
        data: { act: a, id },
        icon: /descargar|exportar/i.test(a) ? 'download' : '',
      }),
    )
    .join('');
  let content = '';
  if (v.kind === 'dashboard') return role === EST ? studentHome() : roleHome();
  if (mode === 'read') {
    let values = last?.data || {};
    content = methodFields(v, values, false) + (rowActions ? '<div class="formfoot">' + rowActions + '</div>' : '');
    if (records.length > 1)
      content +=
        '<div class="section">' +
        table(
          ['Fecha', 'Responsable', 'Registro'],
          records
            .slice()
            .reverse()
            .map((r, i) => [
              E(r.date),
              E(r.name),
              btn('Ver', 'generic-detail', { cls: 'small', data: { id, idx: records.length - 1 - i } }),
            ]),
        ) +
        '</div>';
  } else {
    content = form(
      'generic',
      methodFields(v, last?.data || {}, true),
      rowActions || btn('Guardar', '', { cls: 'primary', submit: true }),
      'data-id="' + E(id) + '"',
    );
  }
  let secondary = '';
  if (records.length) {
    secondary = panel(
      'Historial',
      table(
        ['Fecha', 'Acción', 'Estado'],
        records
          .slice(-8)
          .reverse()
          .map((q) => [E(q.date), E(q.action), tag(q.status || 'Registrado')]),
      ),
      's4',
    );
  } else if (mode !== 'read') {
    secondary = panel(
      'Registros relacionados',
      empty('Sin movimientos en esta vista', 'Los registros guardados aparecerán aquí.'),
      's4',
    );
  }
  let side = secondary && mode === 'read' ? 's8' : secondary ? 's8' : 's12';
  return (
    (compact ? '' : title(operationalTitle(v), desc)) +
    '<div class="grid12">' +
    panel(
      mode === 'read' ? 'Detalle de información' : 'Datos de ' + (mode === 'manage' ? 'gestión' : 'registro'),
      content,
      side,
    ) +
    secondary +
    '</div>'
  );
}

function handleGeneric(id, act, f, values) {
  const v = V[id];
  if (!v) return;
  let a = normalize(act),
    read = /consultar|buscar|revisar|ver detalle|previsualizar/i.test(a),
    exporting = /exportar|descargar|imprimir|generar (?:constancia|reporte|pdf)|emitir/i.test(a);
  if (exporting) {
    let rec = (db.records[id] || []).at(-1)?.data || values || {};
    let lines = v.fields.map((f, i) => f.label + ': ' + (rec['x' + i] || inferValue(f.label)));
    if (/excel|exportar|reporte/i.test(a))
      xlsx(id + '-muestra', [
        ['Campo', 'Valor'],
        ...v.fields.map((f, i) => [f.label, rec['x' + i] || inferValue(f.label)]),
      ]);
    else pdf(id + '-muestra', v.title, lines);
    audit(act, v.title);
    toast('Documento de demostración generado.');
    return;
  }
  if (/acceder|abrir aula|ir al aula/i.test(a)) {
    setRoute('view', role === EST ? 'RF-EST-013' : 'RF-DOC-010');
    return;
  }
  if (read && !/validar|registrar/.test(a)) {
    let data = values || {};
    openModal(v.title, methodFields(v, data, false), btn('Cerrar', 'close-modal'));
    return;
  }
  if (f && !f.reportValidity()) return;
  const data = values || (f && formData(f)) || {};
  let list = (db.records[id] ??= []);
  list.push({
    id: uid('REG'),
    data,
    date: now(),
    name: currentUser().name,
    role,
    action: act,
    status: /rechazar|anular/i.test(act)
      ? 'Rechazado'
      : /observar/i.test(act)
        ? 'Observado'
        : /aprobar|aceptar|confirmar/i.test(act)
          ? 'Aprobado'
          : 'Registrado',
  });
  audit(act, v.title);
  closeModal();
  if (screen === 'view' && viewId === id) render();
  toast('Registro guardado.');
}

function advanceCase(q, detail) {
  q.history.push({ action: 'Atención aceptada', role, date: now(), detail });
  if (q.step + 1 < q.route.length) {
    q.step++;
    q.owner = q.route[q.step];
    q.state = 'En evaluación';
  } else {
    q.state = 'Cerrado';
    const s = sOf(q.student);
    if (s) {
      if (/reserva/i.test(q.title)) s.situation = 'Reserva de matrícula';
      if (/retiro/i.test(q.title)) s.situation = 'Retirado';
      if (/reingreso/i.test(q.title)) s.situation = 'Regular';
    }
  }
}

function evidence(id) {
  let p = RAW[id] || PROC[id];
  if (!p) {
    let d = DATA.decisions.find((x) => x[0] === id);
    return openModal(
      'Referencia ' + id,
      d ? '<p>' + E(d.slice(1).join(' · ')) + '</p>' : notice('Consulta el inventario de fuentes del análisis.'),
    );
  }
  let content =
    '<p class="muted">' +
    E(p.title || p.name || id) +
    '</p><pre style="white-space:pre-wrap;font-family:inherit;font-size:.85rem;line-height:1.6">' +
    E(JSON.stringify(p, null, 2)) +
    '</pre>';
  openModal('Evidencia · ' + id, content, btn('Cerrar', 'close-modal'));
}

function focusCase(id) {
  return focused[id] ? 'V-TRA-' + focused[id] : null;
}

function eligibleRequest(id) {
  let s = student();
  return db.offer.filter(
    (c) =>
      inPlan(s, c) &&
      (id === 'V-TRA-13'
        ? db.period.state !== 'Cerrado' &&
          db.acts[db.period.id + '|' + c.id]?.state === 'Publicada' &&
          db.grades[db.period.id + '|' + c.id]?.[s.id]
        : !s.passed?.includes(c.id) && (s.failed.includes(c.id) || c.cycle > s.cycle)),
  );
}

function routeFor(id, d) {
  if (id === 'RF-TRA-002' || id === 'V-TRA-16') {
    let cat = db.records['RF-TRA-001']?.find((x) => x.data.x0 === d.x0)?.data;
    let owner = ROLES.find((r) => r === cat?.x2) || SEC,
      paid = cat ? !!cat.x4 && cat.x4 !== 'Gratuito' : true;
    return ['P24', [MP, ...(paid ? [CAJA] : []), ...(owner === MP ? [] : [owner]), MP], paid];
  }
  return DATA.caseRoutes[id];
}

function requestFields(v) {
  let extra = '';
  if (['RF-TRA-002', 'V-TRA-16'].includes(v.id))
    extra = notice('Mesa de Partes recibe el FUT, deriva la atención y registra la entrega.');
  if (v.id === 'V-TRA-08')
    extra = pick('Docente supervisor', 'supervisor', options(db.accounts.filter((a) => enabledRole(a, DOC))));
  if (v.id === 'V-TRA-07')
    extra = pick('Unidad de destino', 'target', options(db.offer.filter((c) => inPlan(student(), c))));
  if (v.id === 'V-TRA-09') extra = pick('Campo a rectificar', 'field', ['Nombre completo', 'Celular', 'Dirección']);
  if (v.id === 'V-TRA-17') extra = pick('Programa de destino', 'program', db.programs);
  return extra + methodFields(v, {}, true);
}

function decisionExtra(q) {
  let end = q.step === q.route.length - 1,
    prev = q.detail || {},
    out = '';
  if (role === DIR) out += input('Resolución o referencia de autorización', 'resolution');
  if (q.view === 'V-TRA-15' && role === JUA)
    out +=
      input('Integrantes del jurado', 'jury') +
      input('Fecha de evaluación', 'exam', '', 'date') +
      input('Nota del acta', 'grade', '', 'number', { min: 0, max: 20 }) +
      input('Acta de evaluación', 'act');
  if (q.view === 'V-TRA-15' && role === SEC && end) out += input('Número de registro del título', 'register');
  if (q.view === 'V-TRA-13' && role === DOC)
    out +=
      pick('Resultado propuesto', 'result', ['Ratificar', 'Rectificar'], 'Ratificar') +
      input('Nueva nota de la evaluación', 'value', '', 'number', { min: 0, max: 20, step: '.01' });
  if (q.recovery && role === DOC)
    out +=
      input('Nota de recuperación', 'grade', '', 'number', { min: 0, max: 20, step: '.01' }) +
      input('Referencia de acta', 'act');
  if (q.view === 'V-TRA-17' && end)
    out += pick(
      'Plan de destino',
      'plan',
      db.plans.filter((p) => p.program === q.data.program).map((p) => p.name),
    );
  if (end && ['V-TRA-02', 'V-TRA-03', 'V-TRA-04', 'V-TRA-06', 'V-TRA-15', 'V-TRA-16', 'RF-TRA-002'].includes(q.view))
    out += input('Documento o respuesta para entrega', 'response');
  return out;
}

function processDecision(q, d, err) {
  let end = q.step === q.route.length - 1;
  if (q.view === 'V-TRA-01' && enr(q.student)?.receipt)
    return err('El cobro ya se efectuó. Revisa el pago en Tesorería.');
  if (role === DIR && !d.resolution) return err('Indica la resolución.');
  if (q.view === 'V-TRA-15' && role === JUA && (!d.jury || !d.exam || !d.act || d.grade === ''))
    return err('Completa jurado, fecha, nota y acta.');
  if (q.view === 'V-TRA-15' && role === SEC && end && !d.register)
    return err('Indica el número de registro del título.');
  if (q.recovery && role === DOC && (!d.act || d.grade === ''))
    return err('Completa el resultado y referencia de acta.');
  if (q.view === 'V-TRA-13' && role === DOC && d.result === 'Rectificar' && d.value === '')
    return err('Indica la nota corregida.');
  if (end && 'response' in d && !d.response) return err('Indica el documento o la respuesta.');
  q.detail = {
    ...q.detail,
    ...Object.fromEntries(
      Object.entries(d).filter(([k, v]) => !['reason', 'decision', 'deadline'].includes(k) && v !== ''),
    ),
  };
  return true;
}

function finishCase(q) {
  let s = sOf(q.student),
    d = q.data,
    z = q.detail || {},
    code = q.view;
  if (code === 'V-TRA-01') applyBenefit(q.student, q.discount, 'Expediente ' + q.id);
  if (code === 'V-TRA-10') {
    s.situation = 'Regular';
    s.academic = true;
  }
  if (code === 'V-TRA-11') s.situation = /licencia/i.test(d.x0) ? 'Licencia' : 'Reserva de matrícula';
  if (code === 'V-TRA-14') s.extra = [...new Set([...(s.extra || []), d.x0])];
  if (code === 'V-TRA-07' && d.target) {
    creditUnit(s, d.target);
    s.failed = s.failed.filter((k) => k !== d.target);
  }
  if (code === 'V-TRA-17') {
    s.program = d.program;
    s.plan = z.plan;
  }
  if (code === 'V-TRA-09') {
    let a = findUser(q.student);
    if (d.field === 'Nombre completo') {
      s.name = a.name = d.x1;
      let p = db.people.find((x) => x.id === q.student);
      if (p) p.name = s.name;
    } else a.personal[d.field === 'Celular' ? 'phone' : 'address'] = d.x1;
  }
  if (code === 'V-TRA-13' && z.result === 'Rectificar') {
    let k = q.period + '|' + d.x0,
      g = db.grades[k]?.[s.id];
    if (g) {
      g[/2/.test(d.x1) ? 'u2' : 'u1'] = +z.value;
      db.acts[k] = { state: 'Remitida', rectification: q.id };
      db.official.Actas = { state: 'Pendiente' };
    }
  }
  if (q.recovery && +z.grade >= db.settings.grade) {
    creditUnit(s, d.x0);
    s.failed = s.failed.filter((k) => k !== d.x0);
  }
  if (code === 'V-TRA-15') {
    s.titleRecord = z.register;
    s.situation = 'Titulado/a';
  }
  if (z.response || ['V-TRA-05', 'V-TRA-08'].includes(code)) {
    q.docNo = String(db.issued.length + 1).padStart(4, '0') + '-' + q.period;
    db.issued.push(q.id);
  }
}

function creditUnit(s, id) {
  if (!s.passed?.includes(id)) {
    (s.passed ??= []).push(id);
    if (!s.failed.includes(id)) {
      s.previous.units++;
      s.previous.total += course(id).credits;
    }
    s.previous.approved++;
    s.previous.credits += course(id).credits;
  }
}

function queue(id) {
  let delivery = ['V-EXP-05', 'RF-TRA-007'].includes(id),
    archive = id === 'RF-TRA-008',
    subtitle = 'Abre un expediente para revisar el sustento y la ruta de atención.';
  let list = db.requests
    .filter((q) =>
      role === EST
        ? q.student === userId
        : (role === DIR && archive) || q.route?.includes(role) || q.owner === role || (q.staff && q.student === userId),
    )
    .filter((q) => role !== DOC || !q.teacher || q.teacher === userId);
  if (id === 'RF-SEC-004') list = list.filter((q) => /TRA-1[0127]/.test(q.view));
  else if (id === 'RF-SEC-007') list = list.filter((q) => /TRA-0[236]/.test(q.view));
  else if (id === 'RF-SEC-003') list = list.filter((q) => q.owner === SEC && pending(q));
  else if (id === 'V-RES-01') list = list.filter((q) => q.owner === DIR || q.detail?.resolution);
  else if (focusCase(id)) list = list.filter((q) => q.view === focusCase(id));
  if (id === 'V-EXP-03') list = list.filter((q) => q.owner === role && pending(q));
  if (['V-EXP-04', 'RF-TRA-006'].includes(id)) list = list.filter((q) => q.state === 'Observado');
  if (id === 'RF-TRA-003') list = list.filter((q) => q.owner === MP && !q.step && pending(q));
  if (id === 'RF-TRA-004') list = list.filter((q) => q.requiresPay);
  if (id === 'RF-TRA-005') list = list.filter(pending);
  if (id === 'V3-REP-01') list = list.filter((q) => q.recovery);
  if (delivery) list = list.filter((q) => q.docNo);
  if (archive) list = list.filter((q) => !pending(q));
  if (id === 'RF-TRA-002') list = list.filter((q) => q.student === userId);
  return (
    title(
      labelOf(id),
      delivery ? 'Registra el canal y la constancia de entrega.' : subtitle,
      role === EST ? go('Nueva solicitud', 'V-EXP-01', 'secondary') : archive ? ex('Exportar reporte', 'requests') : '',
    ) +
    grid(
      metric('Expedientes', list.length, 'En esta vista', 'folder', 's4'),
      metric(
        'Por atender',
        list.filter((q) => pending(q) && q.owner === role).length,
        'Asignados al cargo',
        'clock',
        's4',
      ),
      metric('Observados', list.filter((q) => q.state === 'Observado').length, 'Subsanación', 'alert', 's4'),
      panel(
        delivery ? 'Documentos emitidos' : 'Seguimiento',
        tableSearch('cases') +
          '<div data-table="cases">' +
          table(
            ['Expediente', 'Solicitante', 'Trámite', 'Área', 'Pago', 'Estado', 'Acciones'],
            list.map((q) => [
              E(q.id),
              E(userName(q.student)),
              E(q.title),
              E(q.owner),
              q.requiresPay ? tag(q.payment) : '—',
              tag(q.archived ? 'Archivado' : q.delivered ? 'Entregado' : q.state),
              btn(q.owner === role && pending(q) ? 'Atender' : 'Detalle', 'request-detail', {
                cls: 'small',
                data: { id: q.id },
              }) +
                (q.docNo ? ex('Documento', 'document', q.id) : '') +
                (delivery && !q.delivered ? ex('Entregar', 'deliver', q.id) : '') +
                (archive && role === MP && !q.archived && (!q.docNo || q.delivered)
                  ? ex('Archivar', 'archive', q.id)
                  : ''),
            ]),
            'Sin expedientes en esta etapa',
          ) +
          '</div>',
      ),
    )
  );
}

function repPage() {
  let head =
    role === EST
      ? panel(
          'Solicitar recuperación',
          student().failed.length
            ? sheet(
                'rep',
                pick('Unidad pendiente', 'unit', options(student().failed.map(course))) +
                  req('Motivo', 'reason', '', 'textarea'),
                'Presentar a Secretaría',
              )
            : empty('No tienes unidades pendientes'),
        )
      : role === CAJA
        ? go('Registrar pago presencial', 'RF-CAJ-003', 'secondary')
        : '';
  return queue('V3-REP-01') + head;
}

function workPage(id) {
  let cfg = {
    'V-PRA-02': ['Informes de prácticas', DOC, 'Semana|Actividades|Horas|Evidencia'],
    'V-PRA-03': ['Supervisión de prácticas', DOC, ''],
    'V-DOC-01': ['Documentación pedagógica', COORD, 'Tipo de documento|Archivo'],
    'RF-DOC-008': ['Sílabos y unidades asignadas', COORD, 'Sílabo'],
    'V-DOC-02': ['Actualización documental', UA, 'Datos profesionales|Título o certificado'],
    'RF-DOC-003': [
      'Expediente profesional',
      UA,
      'Formación académica|Especialidad|Experiencia acreditada|Capacitaciones|Sustento',
    ],
    'RF-DOC-011': ['Incidencias de ambientes', COORD, 'Ambiente|Descripción|Foto'],
    'V-PRA-01': ['Entidad de prácticas', DOC, 'Entidad|Carta de presentación'],
  }[id];
  let [name, owner, labels] = cfg,
    canAdd = (role === DOC && owner !== DOC) || role === EST,
    pr = id.startsWith('V-PRA'),
    approval = db.requests.find((q) => q.view === 'V-TRA-08' && q.student === userId && q.state === 'Cerrado'),
    entity = db.work.find((w) => w.view === 'V-PRA-01' && w.by === userId && w.state === 'Conforme');
  let list = db.work.filter((w) =>
    canAdd
      ? w.by === userId && w.view === id
      : w.owner === role &&
        (!w.teacher || w.teacher === userId) &&
        (pr
          ? w.view.startsWith('V-PRA')
          : id === 'V-DOC-02'
            ? ['RF-DOC-003', id].includes(w.view)
            : id === 'V-DOC-01'
              ? ['RF-DOC-008', 'RF-DOC-011', id].includes(w.view)
              : w.view === id),
  );
  let fields =
    (['V-DOC-01', 'RF-DOC-008'].includes(id) ? pick('Unidad didáctica', 'unit', options(myCourses())) : '') +
    labels
      .split('|')
      .filter(Boolean)
      .map((k) =>
        /Archivo|Foto|Sílabo|Sustento|Evidencia|certificado|Carta/.test(k)
          ? input(k, k, '', 'file', { required: k !== 'Foto' })
          : req(k, k, '', /Semana|Horas/.test(k) ? 'number' : 'text', { min: 1 }),
      )
      .join('');
  return (
    title(
      name,
      canAdd
        ? 'Envía la información y consulta las observaciones del responsable.'
        : 'Revisa los documentos y registra una respuesta.',
    ) +
    grid(
      canAdd
        ? panel(
            'Presentación',
            pr && (!approval || (id === 'V-PRA-02' && !entity))
              ? notice(
                  !approval
                    ? 'Solicita primero tus prácticas desde el catálogo.'
                    : 'Se requiere una entidad aceptada por el supervisor.',
                ) + go('Trámites', 'V-EXP-01', 'secondary')
              : sheet('work', fields, 'Presentar', id),
            's5',
          )
        : '',
      panel(
        'Seguimiento',
        table(
          ['Responsable', 'Documento', 'Estado', 'Observación', 'Acción'],
          list.map((w) => [
            E(userName(w.by)),
            E(labelOf(w.view)),
            tag(w.state),
            E(w.reply || '—'),
            ex('Detalle', 'work', w.id),
          ]),
        ),
        canAdd ? 's7' : 's12',
      ),
    )
  );
}

function special(id) {
  if (id === 'V-MAT-03' && role === BIE)
    return (
      title('Encuesta de Bienestar', 'Constancias de cumplimiento del periodo ' + db.period.id) +
      panel(
        'Estudiantes',
        table(
          ['Estudiante', 'Ciclo', 'Cumplimiento', 'Acción'],
          db.students
            .filter((s) => s.kind !== 'egreso')
            .map((s) => [
              E(s.name),
              s.cycle,
              tag(s.survey ? 'Registrado' : 'Pendiente'),
              s.survey ? '—' : ex('Registrar constancia', 'survey', s.id),
            ]),
        ),
      )
    );
  if (role === CAJA && ['RF-MAT-005', 'V-MAT-07'].includes(id))
    return (
      title(
        'Órdenes de matrícula',
        'Estado del pago y beneficios por estudiante.',
        go('Registrar cobro', 'RF-CAJ-003', 'secondary'),
      ) +
      panel(
        'Matrículas del periodo',
        table(
          ['Solicitud', 'Estudiante', 'Descuento', 'Importe', 'Pago', 'Recibo'],
          db.enrollments
            .filter((e) => e.period === db.period.id && e.state !== 'Borrador')
            .map((e) => [
              E(e.id),
              E(userName(e.student)),
              (benefit(e.student)?.discount || 0) + ' %',
              money(e.amount),
              tag(e.payment),
              E(e.receipt || '—'),
            ]),
        ),
      )
    );
  if (id === 'RF-USU-001') return peoplePage();
  if (id === 'RF-USU-008') return mailPage();
  if (id === 'V2-AC-01') return cred4();
  if (id === 'RF-USU-005') return permissionsPage() + staffAccess();
  if (id === 'V-CFG-06') return activation();
  if (['V-ADM-11', 'V-CFG-04', 'V-CFG-05', 'RF-PLA-003', 'RF-PLA-008', 'RF-TRA-001'].includes(id)) {
    let v = V[id],
      fields = methodFields(v);
    if (id === 'RF-TRA-001')
      fields =
        req('Trámite', 'x0') +
        req('Requisitos', 'x1') +
        pick('Área responsable', 'x2', [SEC, UA, CAJA, BIE, FC, MP]) +
        req('Plazo en días', 'x3', 5, 'number', { min: 1, max: 60 }) +
        pick('Concepto', 'x4', ['Gratuito', 'Trámite'], 'Gratuito') +
        pick('Canal', 'x5', ['Presencial', 'Virtual']);
    if (id === 'V-CFG-04') fields = req('Fecha', 'x0', '', 'date') + req('Motivo', 'x1');
    return (
      title(labelOf(id), 'Registra y consulta los datos vigentes.') +
      grid(
        panel('Nuevo registro', sheet('catalog', fields, 'Guardar', id), 's5'),
        panel(
          'Registros',
          table(
            v.fields.map((x) => x.label),
            (db.records[id] || []).map((x) => v.fields.map((_, i) => E(x.data['x' + i] || '—'))),
          ),
          's7',
        ),
      )
    );
  }
  if (['RF-SEC-001', 'RF-EST-009', 'RF-SEC-008'].includes(id)) return recordsPage(id);
  if (id === 'RF-EST-003' || id === 'RF-USU-006')
    return (
      title('Perfil institucional', role) +
      grid(
        panel(
          'Identificación',
          rowsOf({
            Nombre: currentUser().name,
            Usuario: userId,
            'Correo institucional': currentUser().email || '—',
            Estado: currentUser().state,
          }),
          's7',
        ),
        panel(
          'Vinculación',
          rowsOf({ Cargos: currentUser().roles.join(' · '), Institución: db.institution.name }) +
            (role === EST ? go('Actualizar contacto', 'RF-EST-004', 'secondary') : ''),
          's5',
        ),
      )
    );
  if (id === 'RF-DOC-002' && role === JUA)
    return (
      title('Directorio docente', 'Docentes vinculados a la institución') +
      panel(
        'Docentes',
        table(
          ['Nombre', 'Correo', 'Contacto'],
          db.accounts
            .filter((a) => a.roles.includes(DOC))
            .map((a) => [a.name, a.email, a.personal?.phone || a.phone].map(E)),
        ),
      )
    );
  if (['RF-PLA-002', 'RF-PLA-004', 'RF-PLA-005', 'RF-PLA-006'].includes(id)) return curriculumPage(id);
  if (/^RF-HOR-|^V-HOR-|^RF-DOC-00[46]$|^RF-EST-011$/.test(id)) return scheduleExtra(id);
  if (id === 'RF-DOC-009')
    return (
      title(
        'Plazos y reportes de evaluación',
        'Cierre de notas · ' + (db.period.noteDeadline || 'Sin plazo'),
        tag(noteOpen() ? 'Habilitado' : 'Cerrado'),
      ) +
      panel(
        'Avance por unidad',
        table(
          ['Unidad', 'Matriculados', 'Notas registradas', 'Acta', 'Acción'],
          myCourses().map((c) => {
            let k = db.period.id + '|' + c.id;
            return [
              E(c.name),
              studentsOf(c.id).length,
              Object.keys(db.grades[k] || {}).length,
              tag(db.acts[k]?.state || 'Sin remitir'),
              ex('Reporte', 'report', c.id),
            ];
          }),
        ),
      )
    );
  if (/^RF-CAJ-00[24578]$/.test(id)) return moneyPage(id);
  if (['V-ASI-02', 'V-ASI-03'].includes(id)) return justPage();
  if (id === 'V3-REP-01') return repPage();
  if (id === 'RF-TRA-002')
    return role === EST
      ? requestForm('V-TRA-16')
      : queue(id) +
          panel('Preparar FUT', form('request', requestFields(V[id]), send('Enviar FUT'), 'data-id="' + id + '"'));
  if (/^(V-EXP-0[2345]|V-(BIE|CON|REV|RES|SUB)-01|V-TIT-0[12]|RF-TRA-00[345678]|RF-SEC-00[347])$/.test(id))
    return queue(id);
  if (/^V-PRA-|^V-DOC-|^RF-DOC-(003|008|011)$/.test(id)) return workPage(id);
  if (id === 'RF-EST-012')
    return (
      title('Comunicados académicos', db.period.id) +
      grid(
        panel(
          'Calendario',
          rowsOf({
            'Matrícula regular': db.period.regularFrom + ' al ' + db.period.regularTo,
            'Matrícula extemporánea': db.period.lateFrom + ' al ' + db.period.lateTo,
            'Fin del periodo': db.period.end,
          }),
          's6',
        ),
        panel(
          'Feriados y días sin clases',
          table(
            ['Fecha', 'Motivo'],
            (db.records['V-CFG-04'] || []).map((x) => [E(x.data.x0), E(x.data.x1)]),
          ),
          's6',
        ),
        panel('Cambios de horario', changes()),
      )
    );
  if (id === 'RF-SEC-009')
    return (
      title(
        'Reportes y tiempos de atención',
        'Historial de expedientes',
        ex('Exportar Excel', 'requests', '', 'secondary'),
      ) +
      panel(
        'Trámites',
        table(
          ['Código', 'Trámite', 'Recepción', 'Última atención', 'Área', 'Estado'],
          caseRows()
            .slice(1)
            .map((r) => r.map(E)),
        ),
      )
    );
  if (id === 'V-MAT-01')
    return (
      title('Documentos de ingreso', 'Validación realizada por Secretaría.') +
      panel(
        'Expediente',
        rowsOf({
          Estudiante: student().name,
          Programa: student().program,
          Documentos: student().docs ? 'Verificados' : 'Incompletos',
        }),
      )
    );
  if (id === 'RF-MAT-012' && role === TIC)
    return (
      title('Padrón y registro oficial', 'Consulta el resultado consignado por Secretaría.') +
      panel(
        'Padrón',
        rowsOf({
          Matrículas: officialRows('Matriculas').length - 1,
          'Carga manual': db.official.Matriculas?.state || 'Sin carga',
          Observaciones: db.official.Matriculas?.detail || '—',
        }),
      )
    );
  if (id === 'V-ADM-10' && isPreview() && previewState === 'Convocatoria cerrada')
    return title('Registro de ingresantes', 'Convocatoria cerrada') + incomingPage();
  return null;
}

function caseRows() {
  return [
    ['Código', 'Trámite', 'Recepción', 'Última atención', 'Área', 'Estado'],
    ...db.requests
      .filter((q) => role !== MP || q.route.includes(MP))
      .map((q) => [q.id, q.title, q.created || '—', q.history.at(-1)?.date || '—', q.owner, q.state]),
  ];
}

function command(cmd, id) {
  let s = sOf(id),
    q = db.requests.find((x) => x.id === id),
    c = db.cash.find((x) => x.id === id),
    w = db.work.find((x) => x.id === id);
  switch (cmd) {
    case 'to-flow':
    case 'forward-flow': {
      standalone = false;
      db = live;
      reviewPage = 'flow';
      if (cmd === 'forward-flow') {
        let next = PROC[reviewPid]?.edges.filter((e) => e.src === reviewNid) || [];
        if (next.length === 1) {
          reviewTrail.push(reviewNid);
          reviewNid = next[0].dest;
        }
      }
      render();
      return;
    }
    case 'step': {
      let vs = ACTIVE.filter(
        (v) =>
          (reviewRole === 'Todos' || v.roles.includes(reviewRole)) &&
          (reviewModule === 'Todos' || v.module === reviewModule) &&
          normalize(v.id + ' ' + v.title + ' ' + v.module + ' ' + v.roles.join(' ')).includes(normalize(reviewSearch)),
      );
      if (!vs.length) vs = ACTIVE;
      let v = vs[(vs.findIndex((x) => x.id === previewId) + Number(id) + vs.length) % vs.length];
      return setupPreview(
        v.id,
        v.roles.includes(reviewRole) ? reviewRole : v.roles.includes(previewActor) ? previewActor : v.roles[0],
      );
    }
    case 'survey':
      if (role === BIE) {
        s.survey = true;
        return succeed('Constancia de encuesta registrada.');
      }
      return;
    case 'date':
      return openModal(
        'Fecha de la simulación',
        notice('Se aplica a todos los cargos de este archivo. El registro de acciones usa la hora real.') +
          sheet('date', req('Día de trabajo', 'date', today(), 'date'), 'Usar esta fecha'),
      );
    case 'activate':
      db.period.state = 'Activo';
      return succeed('Periodo activo.');
    case 'plan-export':
      return download(
        new Blob([JSON.stringify({ plans: db.plans, offer: db.offer }, null, 2)], { type: 'application/json' }),
        'Plan-MiCAMPUS.json',
      );
    case 'record':
      return pdf('historial-' + id, 'Historial de ' + s.name, [
        s.program,
        s.plan,
        'Aprobadas: ' + s.previous.approved,
        'Creditos: ' + s.previous.credits,
        ...transcript(s).map((r) => r.join(' / ')),
      ]);
    case 'report':
      return xlsx('reporte-' + id, [
        ['Estudiante', 'Unidad', 'Nota', 'Acta'],
        ...studentsOf(id).map((s) => [
          s.name,
          courseName(id),
          noteValue(db.grades[db.period.id + '|' + id]?.[s.id]),
          db.acts[db.period.id + '|' + id]?.state || 'Sin acta',
        ]),
      ]);
    case 'requests':
      return xlsx('tramites', caseRows());
    case 'hist':
      return openModal(s.name, dossier(s));
    case 'graduate':
      return openModal(
        s.name,
        dossier(s) +
          (canGraduate(s)
            ? sheet(
                'graduate',
                req('Verifiqué el cumplimiento del plan, prácticas y requisitos de egreso', 'ok', false, 'check') +
                  req('Referencia del expediente de egreso', 'ref'),
                'Registrar egreso',
                id,
              )
            : notice(
                s.kind === 'egreso'
                  ? 'Egreso registrado.'
                  : 'Se requiere completar todas las unidades y el expediente antes de registrar el egreso.',
              )),
      );
    case 'dossier':
      return openModal(
        s.name,
        dossier(s) +
          sheet(
            'dossier',
            req('Ciclo autorizado', 'cycle', s.cycle, 'number', { min: 1, max: 6 }) +
              input('Documentos conformes', 'docs', s.docs, 'check') +
              input('Continuidad autorizada', 'academic', s.academic, 'check') +
              req('Fundamento', 'reason', '', 'textarea'),
            'Guardar evaluación',
            id,
          ),
      );
    case 'assign':
      return openModal(
        courseName(id),
        sheet(
          'assign',
          pick('Docente', 'teacher', options(db.accounts.filter((a) => enabledRole(a, DOC))), course(id).teacher),
          'Asignar',
          id,
        ),
      );
    case 'return-schedule':
      return openModal(
        'Observar propuesta',
        sheet('return-schedule', req('Motivo', 'reason', '', 'textarea'), 'Devolver'),
      );
    case 'adjust':
      return openModal(
        'Recibo ' + c.receipt,
        sheet(
          'adjust',
          pick('Operación', 'operation', ['Corregir', 'Anular', 'Devolver']) +
            input('Recibo sustituto para corrección', 'receipt') +
            req('Motivo', 'reason', '', 'textarea'),
          'Confirmar movimiento',
          id,
        ),
      );
    case 'document':
      return pdf(q.docNo, 'Documento ' + q.docNo, [
        q.title,
        userName(q.student),
        q.id,
        q.detail?.response || 'Solicitud atendida',
        ...Object.entries(q.detail || {})
          .filter(([k]) => k !== 'response')
          .map(([k, v]) => k + ' - ' + v),
        ...(/TRA-0[236]/.test(q.view) ? transcript(sOf(q.student)).map((r) => r.join(' / ')) : []),
      ]);
    case 'deliver':
      return openModal(
        q.title,
        sheet(
          'deliver',
          pick('Medio de entrega', 'channel', ['Presencial', 'Correo institucional']) +
            req('Referencia de recepción', 'receipt'),
          'Registrar entrega',
          id,
        ),
      );
    case 'archive':
      q.archived = now();
      return succeed('Expediente archivado.');
    case 'just': {
      let j = db.just.find((x) => x.id === id);
      return openModal(
        'Justificación de ' + userName(j.student),
        rowsOf({ Motivo: j.reason, Sustento: j.proof || 'Sin archivo' }) +
          sheet(
            'just-review',
            pick('Decisión', 'state', ['Aprobada', 'Rechazada']) + req('Respuesta', 'reply', '', 'textarea'),
            'Responder',
            id,
          ),
      );
    }
    case 'work':
      return openModal(
        labelOf(w.view),
        rowsOf(w.data) +
          (role === w.owner && w.state === 'Presentado'
            ? sheet(
                'work-review',
                pick('Decisión', 'state', ['Conforme', 'Observado']) + req('Respuesta', 'reply', '', 'textarea'),
                'Atender',
                id,
              )
            : ''),
      );
    default:
      return credentialCommands(cmd, id);
  }
}

function commit(cmd, id, d, err, f) {
  let s = sOf(id),
    q = db.requests.find((x) => x.id === id),
    c = db.cash.find((x) => x.id === id),
    p = db.period;
  switch (cmd) {
    case 'date':
      db.date = d.date;
      return succeed('Fecha de simulación actualizada.');
    case 'catalog':
      (db.records[id] ??= []).push({ data: d, date: now(), name: currentUser().name, role });
      return succeed('Registro guardado.');
    case 'graduate':
      if (!canGraduate(s) || !d.ok) return err('Verifica los requisitos.');
      s.kind = 'egreso';
      s.situation = 'Egresado/a';
      s.egress = { ...d, date: today() };
      return succeed('Egreso registrado. Se conserva el historial.');
    case 'dossier':
      s.docs = !!d.docs;
      s.academic = !!d.academic;
      s.cycle = +d.cycle;
      s.reason = d.reason;
      if (s.academic && s.situation === 'Revisión de continuidad')
        s.situation = s.failed.length ? 'Repitencia' : 'Regular';
      return succeed('Expediente actualizado.');
    case 'guides':
      if (d.to < d.from) return err('Revisa las fechas.');
      db.guide = { ...d, owner: currentUser().name, date: now() };
      return succeed('Lineamientos publicados.');
    case 'assign':
      course(id).teacher = d.teacher;
      db.schedule = 'Borrador';
      return succeed('Carga asignada. Completa y remite la propuesta.');
    case 'return-schedule':
      db.schedule = 'Observado';
      db.guide = { ...db.guide, text: d.reason, owner: currentUser().name, date: today() };
      return succeed('Devuelto a Coordinación.');
    case 'change': {
      let a = course(d.unit),
        day = days.indexOf(d.dow),
        slot = times.indexOf(d.slot);
      if (
        p.state === 'Cerrado' ||
        !inside(d.day, p.start, p.end) ||
        db.offer.some(
          (o) =>
            o !== a &&
            o.day === day &&
            o.slot === slot &&
            (o.room === d.room ||
              o.teacher === a.teacher ||
              (o.program === a.program && o.section === a.section && o.cycle === a.cycle)),
        )
      )
        return err('Revisa el periodo y los cruces de aula, sección o docente.');
      db.changes.push({ ...d, period: p.id, old: [a.room, a.day, a.slot] });
      if (d.kind === 'Cambio de horario') {
        Object.assign(a, { day, slot, room: d.room });
        db.schedule = 'Borrador';
        db.official.Horarios = { state: 'Pendiente' };
      }
      return succeed('Modificación registrada.');
    }
    case 'benefit':
      if (enr(d.student)?.receipt || enrolled(enr(d.student)))
        return err('Ya existe un pago o una matrícula confirmada.');
      applyBenefit(d.student, +d.discount, d.reason);
      return succeed('Beneficio aplicado.');
    case 'deposit': {
      let list = (db.deposits ??= []);
      if (list.some((t) => t.op === d.op || t.day === d.day)) return err('Operación o jornada ya conciliada.');
      if (d.date < d.day) return err('El depósito es anterior a la jornada.');
      let total = db.cash
        .filter((o) => (o.day || o.date) === d.day && o.state === 'Registrado')
        .reduce((n, o) => n + o.amount, 0);
      list.push({ ...d, total });
      return succeed('Conciliación registrada.');
    }
    case 'adjust': {
      let en = db.enrollments.find((x) => x.id === c.ref),
        ap = db.applicants.find((x) => x.id === c.ref),
        tr = db.requests.find((x) => x.id === c.ref),
        ref = en || tr;
      if (!db.cashOpen || c.state !== 'Registrado' || enrolled(en) || ap?.admit || (tr && !pending(tr)))
        return err('Se requiere caja abierta y una obligación sin consolidar.');
      if (d.operation === 'Corregir') {
        if (!d.receipt || db.cash.some((o) => o.receipt === d.receipt))
          return err('Indica un nuevo número de recibo único.');
        db.cash.push({ ...c, id: uid('REC'), receipt: d.receipt, original: c.receipt, date: now(), day: today() });
        if (ref) ref.receipt = d.receipt;
        c.state = 'Sustituido';
      } else {
        c.state = d.operation === 'Anular' ? 'Anulado' : 'Devuelto';
        if (ref) {
          ref.payment = 'Pendiente';
          ref.receipt = '';
          if (tr) {
            tr.owner = CAJA;
            tr.step = tr.route.indexOf(CAJA);
          }
        }
        if (ap) ap.paid = false;
      }
      c.reason = d.reason;
      return succeed('Movimiento registrado.');
    }
    case 'deliver':
      q.delivered = now();
      q.history.push({ action: 'Entrega registrada', role, date: now(), detail: d.channel + ' · ' + d.receipt });
      return succeed('Entrega registrada.');
    case 'just':
      if (
        db.attendance[d.key]?.[userId] !== 'Falta' ||
        db.just.some((j) => j.student === userId && j.key === d.key && j.state !== 'Rechazada')
      )
        return err('La falta ya no está disponible.');
      db.just.push({ ...d, id: uid('JUS'), student: userId, state: 'Pendiente' });
      return succeed('Justificación remitida a Coordinación.');
    case 'just-review': {
      let j = db.just.find((x) => x.id === id);
      if (!j || j.state !== 'Pendiente' || p.state === 'Cerrado') return err('La solicitud ya no está disponible.');
      Object.assign(j, d);
      if (j.state === 'Aprobada') db.attendance[j.key][j.student] = 'Falta justificada';
      return succeed('Respuesta registrada.');
    }
    case 'work':
      db.work.push({
        view: id,
        by: userId,
        id: uid('DOC'),
        state: 'Presentado',
        owner: id.startsWith('V-PRA') ? DOC : ['V-DOC-02', 'RF-DOC-003'].includes(id) ? UA : COORD,
        teacher: id.startsWith('V-PRA')
          ? db.requests.find((x) => x.view === 'V-TRA-08' && x.student === userId && x.state === 'Cerrado')?.teacher
          : null,
        data: d,
      });
      return succeed('Documento enviado.');
    case 'work-review':
      Object.assign(
        db.work.find((x) => x.id === id),
        d,
      );
      return succeed('Revisión registrada.');
    case 'rep':
      if (db.requests.some((x) => x.recovery && x.student === userId && x.data.x0 === d.unit && pending(x)))
        return err('Ya hay una recuperación en curso.');
      db.requests.push({
        id: uid('RECUP'),
        period: p.id,
        view: 'V3-REP-01',
        recovery: true,
        title: 'Recuperación · ' + courseName(d.unit),
        student: userId,
        teacher: course(d.unit).teacher,
        route: [SEC, CAJA, DOC, SEC],
        step: 0,
        owner: SEC,
        state: 'En evaluación',
        payment: 'Pendiente',
        requiresPay: true,
        amount: db.fees.tramite,
        data: { x0: d.unit, x1: d.reason },
        history: [{ role, date: now(), action: 'Solicitud registrada', detail: d.reason }],
      });
      return succeed('Recuperación remitida a Secretaría.');
    case 'import':
      return importPlan(f.elements.file.files[0], err);
    default:
      return credentialsSave(cmd, id, d, err);
  }
}
