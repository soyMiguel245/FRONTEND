/* MiCAMPUS 4 · Pagos, tesorería y descuentos. */
function paymentStudent() {
  let e = enr();
  let list = db.requests.filter((q) => q.student === userId && q.owner === CAJA && q.requiresPay);
  let rows = [];
  if (e && e.state !== 'Borrador')
    rows.push([
      E(e.id),
      'Matrícula',
      money(e.amount),
      tag(e.payment),
      e.receipt ? btn(e.receipt, 'download-receipt', { cls: 'small', data: { id: e.receipt } }) : '—',
    ]);
  for (let q of db.requests.filter((q) => q.student === userId && q.requiresPay))
    rows.push([E(q.id), E(q.title), money(q.amount), tag(q.payment || 'Pendiente'), E(q.receipt || '—')]);
  return (
    title('Estado de pago', 'Consulta las obligaciones y los pagos presenciales registrados.') +
    '<div class="grid12">' +
    panel(
      'Obligaciones de pago',
      table(
        ['Código', 'Concepto', 'Importe', 'Estado', 'Recibo'],
        rows,
        'Sin obligaciones pendientes',
        'Las obligaciones aparecen al enviar una solicitud.',
      ),
      's8',
    ) +
    panel(
      'Canal de pago',
      notice('Realiza el pago en la caja de la institución. Tesorería registra el recibo físico.') +
        '<div class="section">' +
        tag('Pago presencial', 'neutral') +
        '</div>',
      's4',
    ) +
    '</div>'
  );
}

function obligations() {
  const rows = [];
  for (let e of db.enrollments.filter(
    (x) => x.period === db.period.id && ['Enviada', 'Observada'].includes(x.state) && x.payment !== 'Pagado',
  ))
    rows.push({
      type: 'matricula',
      id: e.id,
      name: userName(e.student),
      amount: e.amount,
      student: e.student,
      label: 'Matrícula',
    });
  for (let a of db.applicants.filter(
    (a) => !a.paid && !a.admit && (!a.period || a.period === db.period.id) && a.status === 'Ficha generada',
  ))
    rows.push({ type: 'admision', id: a.id, name: a.name, amount: db.fees.admission, label: 'Derecho de admisión' });
  for (let q of db.requests.filter(
    (q) =>
      q.owner === CAJA &&
      q.requiresPay &&
      q.payment !== 'Pagado' &&
      !['Observado', 'Rechazado', 'Cerrado'].includes(q.state),
  ))
    rows.push({
      type: q.recovery ? 'recuperacion' : 'tramite',
      id: q.id,
      name: userName(q.student),
      amount: q.amount,
      label: q.title,
      student: q.student,
    });
  return rows;
}

function treasuryPage(id) {
  if (id === 'RF-CAJ-001')
    return (
      title('Conceptos y tasas', 'Importes de ejemplo configurados para el prototipo.') +
      panel(
        'Tarifario',
        form(
          'fees',
          '<div class="fieldgrid">' +
            input('Derecho de admisión (S/)', 'admission', db.fees.admission, 'number', {
              min: 0,
              step: '.01',
              required: true,
            }) +
            input('Matrícula (S/)', 'matricula', db.fees.matricula, 'number', { min: 0, step: '.01', required: true }) +
            input('Trámite documentario (S/)', 'tramite', db.fees.tramite, 'number', {
              min: 0,
              step: '.01',
              required: true,
            }) +
            '</div>',
          btn('Guardar conceptos', '', { cls: 'primary', submit: true }),
        ),
        's12',
      )
    );
  if (id === 'RF-CAJ-006')
    return (
      title('Apertura y cierre de caja', 'Control de caja presencial.') +
      '<div class="grid12">' +
      panel(
        'Caja del día',
        rowsOf({
          Estado: db.cashOpen ? 'Abierta' : 'Cerrada',
          Responsable: currentUser().name,
          Movimientos: db.cash.length,
          Total: money(db.cash.filter((x) => x.state === 'Registrado').reduce((a, c) => a + c.amount, 0)),
        }) +
          '<div class="formfoot">' +
          btn(db.cashOpen ? 'Cerrar caja' : 'Abrir caja', 'cash-toggle', { cls: 'primary' }) +
          '</div>',
        's6',
      ) +
      panel(
        'Movimientos recientes',
        table(
          ['Recibo', 'Concepto', 'Importe'],
          db.cash.slice(-5).map((c) => [E(c.receipt), E(c.type), money(c.amount)]),
        ),
        's6',
      ) +
      '</div>'
    );
  const list = obligations(),
    cash = db.cash;
  return (
    title(
      id === 'RF-CAJ-003'
        ? 'Registro de cobro presencial'
        : id === 'RF-CAJ-009'
          ? 'Reportes de recaudación'
          : 'Consulta de pagos',
      db.cashOpen ? 'Caja abierta' : 'Caja cerrada',
      btn('Exportar reporte', 'download-cash', { cls: 'secondary', icon: 'download' }),
    ) +
    '<div class="grid12">' +
    metric('Por cobrar', list.length, 'Obligaciones', 'file', 's4') +
    metric(
      'Recaudado',
      money(cash.filter((x) => x.state === 'Registrado').reduce((n, c) => n + c.amount, 0)),
      'Pagos registrados',
      'wallet',
      's4',
    ) +
    metric('Recibos', cash.length, 'Movimientos', 'checkfile', 's4') +
    panel(
      'Obligaciones pendientes',
      tableSearch('cash') +
        '<div data-table="cash">' +
        table(
          ['Código', 'Titular', 'Concepto', 'Importe', 'Acción'],
          list.map((q) => [
            E(q.id),
            E(q.name),
            E(q.label),
            money(q.amount),
            role === CAJA && id === 'RF-CAJ-003'
              ? btn('Registrar cobro', 'cash-pay', {
                  cls: 'small primary',
                  disabled: !db.cashOpen,
                  data: { id: q.id, type: q.type },
                })
              : tag('Pendiente'),
          ]),
        ) +
        '</div>',
      's12',
    ) +
    panel(
      'Movimientos de caja',
      table(
        ['Recibo', 'Titular', 'Concepto', 'Importe', 'Fecha', 'Estado', 'Acción'],
        cash
          .slice()
          .reverse()
          .map((c) => [
            E(c.receipt),
            E(c.name),
            E(c.type),
            money(c.amount),
            E(c.date),
            tag(c.state),
            btn('Ver recibo', 'download-receipt', { cls: 'small', data: { id: c.id } }) +
              (false ? ' ' + btn('Corregir / anular', 'cash-void', { cls: 'small danger', data: { id: c.id } }) : ''),
          ]),
      ),
      's12',
    ) +
    '</div>'
  );
}

function payForm(id, type) {
  let o = obligations().find((x) => x.id === id && x.type === type);
  if (!o) return toast('La obligación ya fue atendida.', true);
  openModal(
    'Registrar pago presencial',
    rowsOf({ Titular: o.name, Concepto: o.label, 'Monto a cobrar': money(o.amount) }) +
      form(
        'cash-pay',
        '<div class="fieldgrid">' +
          input('Monto recibido', 'amount', o.amount, 'number', { min: 0, step: '.01', required: true }) +
          input('Número de recibo físico', 'receipt', '', 'text', { required: true, maxlength: 12 }) +
          input('Persona que paga (si es diferente)', 'payer', '', 'text', { wide: true }) +
          '</div>',
        btn('Cancelar', 'close-modal') + btn('Registrar cobro', '', { cls: 'primary', submit: true }),
        'data-id="' + E(id) + '" data-type="' + E(type) + '"',
      ),
  );
}

function benefit(id) {
  return db.benefits.find((x) => x.student === id && x.period === db.period.id);
}

function applyBenefit(id, discount, reason) {
  let b = benefit(id);
  if (!b) {
    b = { student: id, period: db.period.id };
    db.benefits.push(b);
  }
  Object.assign(b, { discount, reason });
  let e = enr(id);
  if (e && !enrolled(e) && !e.receipt) {
    e.amount = Math.round(db.fees.matricula * (100 - discount)) / 100;
    e.payment = e.amount ? 'Pendiente' : 'Pagado';
  }
}

function moneyPage(id) {
  if (id === 'RF-CAJ-005')
    return (
      title('Descuentos y exoneraciones', db.period.id) +
      grid(
        panel(
          'Aplicar beneficio',
          sheet(
            'benefit',
            pick('Estudiante', 'student', options(db.students.filter((s) => s.kind !== 'egreso'))) +
              req('Descuento (%)', 'discount', 0, 'number', { min: 0, max: 100 }) +
              req('Sustento', 'reason', '', 'textarea'),
            'Aplicar a matrícula',
          ),
          's5',
        ),
        panel(
          'Beneficios del periodo',
          table(
            ['Estudiante', 'Beneficio', 'Sustento'],
            db.benefits
              .filter((b) => b.period === db.period.id)
              .map((b) => [E(userName(b.student)), b.discount + ' %', E(b.reason)]),
          ),
          's7',
        ),
      )
    );
  if (id === 'RF-CAJ-007')
    return (
      title('Depósitos y conciliación', 'Compara el depósito con la recaudación registrada.') +
      grid(
        panel(
          'Registrar depósito',
          sheet(
            'deposit',
            req('Jornada', 'day', today(), 'date') +
              req('Fecha del depósito', 'date', today(), 'date') +
              req('Operación', 'op') +
              req('Importe depositado', 'amount', '', 'number', { min: 0, step: '.01' }) +
              input('Voucher', 'proof', '', 'file'),
            'Conciliar',
          ),
          's5',
        ),
        panel(
          'Conciliaciones',
          table(
            ['Operación', 'Jornada', 'Recaudado', 'Depósito', 'Diferencia'],
            (db.deposits || []).map((x) => [
              E(x.op),
              E(x.day),
              money(x.total),
              money(x.amount),
              money(x.amount - x.total),
            ]),
          ),
          's7',
        ),
      )
    );
  if (['RF-CAJ-002', 'RF-CAJ-003'].includes(id))
    return (
      title(
        id === 'RF-CAJ-002' ? 'Obligaciones de pago' : 'Registro de cobro presencial',
        db.cashOpen ? 'Caja abierta' : 'Caja cerrada',
        role === CAJA ? go('Control de caja', 'RF-CAJ-006', 'secondary') : '',
      ) +
      panel(
        'Órdenes pendientes',
        tableSearch('cash') +
          '<div data-table="cash">' +
          table(
            ['Orden', 'Titular', 'Concepto', 'Monto', 'Acción'],
            obligations().map((o) => [
              E(o.id),
              E(o.name),
              E(o.label),
              money(o.amount),
              id === 'RF-CAJ-003'
                ? btn('Cobrar', 'cash-pay', {
                    cls: 'primary small',
                    disabled: !db.cashOpen,
                    data: { id: o.id, type: o.type },
                  })
                : go('Ir a cobros', 'RF-CAJ-003', 'small'),
            ]),
          ) +
          '</div>',
      )
    );
  let edit = id === 'RF-CAJ-008';
  return (
    title(
      edit ? 'Corrección, anulación y devolución' : 'Verificación de pagos',
      'Consulta por titular o número de recibo.',
    ) +
    panel(
      'Recibos',
      tableSearch('rec') +
        '<div data-table="rec">' +
        table(
          ['Recibo', 'Titular', 'Concepto', 'Importe', 'Estado', 'Acción'],
          db.cash.map((c) => [
            E(c.receipt),
            E(c.name),
            E(c.type),
            money(c.amount),
            tag(c.state),
            edit && c.state === 'Registrado'
              ? ex('Gestionar', 'adjust', c.id)
              : btn('Ver recibo', 'download-receipt', { cls: 'small', data: { id: c.id } }),
          ]),
        ) +
        '</div>',
    )
  );
}
