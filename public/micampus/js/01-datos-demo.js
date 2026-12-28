/* MiCAMPUS 4 · Datos ficticios iniciales y cambio de periodo. */
function defaultCourses() {
  return [
    {
      id: 'UD-101',
      name: 'Fundamentos de programación',
      cycle: 1,
      credits: 4,
      hours: 6,
      section: 'A',
      teacher: '99000002',
      day: 0,
      slot: 0,
      room: 'Aula 101',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-102',
      name: 'Comunicación y expresión',
      cycle: 1,
      credits: 3,
      hours: 4,
      section: 'A',
      teacher: '99000002',
      day: 1,
      slot: 1,
      room: 'Aula 102',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-103',
      name: 'Matemática aplicada',
      cycle: 1,
      credits: 4,
      hours: 6,
      section: 'A',
      teacher: '99000002',
      day: 3,
      slot: 0,
      room: 'Aula 101',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-401',
      name: 'Desarrollo de aplicaciones',
      cycle: 4,
      credits: 5,
      hours: 7,
      section: 'A',
      teacher: '99000002',
      day: 0,
      slot: 1,
      room: 'Laboratorio 1',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-402',
      name: 'Administración de bases de datos',
      cycle: 4,
      credits: 4,
      hours: 6,
      section: 'A',
      teacher: '99000002',
      day: 2,
      slot: 0,
      room: 'Laboratorio 1',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-403',
      name: 'Gestión de redes',
      cycle: 4,
      credits: 4,
      hours: 6,
      section: 'A',
      teacher: '99000002',
      day: 4,
      slot: 1,
      room: 'Laboratorio 2',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-404',
      name: 'Innovación tecnológica',
      cycle: 4,
      credits: 3,
      hours: 4,
      section: 'A',
      teacher: '99000002',
      day: 2,
      slot: 2,
      room: 'Aula 102',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
    {
      id: 'UD-301',
      name: 'Programación orientada a objetos',
      cycle: 3,
      credits: 3,
      hours: 4,
      section: 'A',
      teacher: '99000002',
      day: 3,
      slot: 1,
      room: 'Laboratorio 1',
      cap: 30,
      prereq: [],
      status: 'Oferta',
    },
  ];
}

function makeDB(fresh = false) {
  const [period, start, end] = terms.mat;
  const person = (row) => ({
    id: row[0],
    name: row[1],
    roles: row[2],
    state: 'Activa',
    password: pass,
    temporary: false,
    validUntil: '',
    email: row[0] + '@ejemplo.invalid',
    phone: '900000000',
    personal: {},
    direct: {},
    created: 'Demo',
  });
  const accounts = (fresh ? [demoAccounts[0]] : demoAccounts).map(person);
  if (fresh) accounts[0].temporary = true;
  const students = fresh
    ? []
    : [
        {
          id: '99000101',
          name: 'Valeria Quispe Huamán',
          program: 'Arquitectura de Plataformas y Servicios de TI',
          plan: 'Plan 2024',
          cycle: 4,
          situation: 'Regular',
          kind: 'continuidad',
          account: true,
          docs: true,
          academic: true,
          survey: false,
          failed: ['UD-301'],
          previous: { units: 21, approved: 20, credits: 61, total: 64, period: '2026-1', grade: 15 },
        },
        {
          id: '99000102',
          name: 'Marco Salazar Flores',
          program: 'Arquitectura de Plataformas y Servicios de TI',
          plan: 'Plan 2026',
          cycle: 1,
          situation: 'Ingresante',
          kind: 'primera',
          account: true,
          docs: true,
          academic: true,
          survey: false,
          failed: [],
          previous: { units: 0, approved: 0, credits: 0, total: 0, period: '—', grade: 0 },
        },
        {
          id: '99000103',
          name: 'Ana Mendoza Rojas',
          program: 'Arquitectura de Plataformas y Servicios de TI',
          plan: 'Plan 2024',
          cycle: 4,
          situation: 'Regular',
          kind: 'continuidad',
          account: true,
          docs: true,
          academic: true,
          survey: true,
          failed: [],
          previous: { units: 21, approved: 21, credits: 64, total: 64, period: '2026-1', grade: 16 },
        },
        {
          id: '99000104',
          name: 'Lucía Cárdenas Soto',
          program: 'Arquitectura de Plataformas y Servicios de TI',
          plan: 'Plan 2024',
          cycle: 6,
          situation: 'Egresada',
          kind: 'egreso',
          account: true,
          docs: true,
          academic: true,
          survey: true,
          failed: [],
          previous: { units: 38, approved: 38, credits: 120, total: 120, period: '2026-1', grade: 16 },
        },
      ];
  const e0 = fresh
    ? []
    : [
        {
          id: 'MAT-20262-001',
          student: '99000103',
          period,
          state: 'Registrada en REGISTRA',
          type: 'Regular',
          courses: ['UD-401', 'UD-402', 'UD-403', 'UD-404'],
          section: 'A',
          payment: 'Pagado',
          amount: 180,
          receipt: '0001',
          observation: '',
          created: 'Demo',
          confirmed: true,
        },
      ];
  return init4(
    {
      ver: 3,
      configured: !fresh,
      institution: { name: 'IESTP Pampas – Tayacaja', address: fresh ? '' : 'Pampas, Tayacaja', contact: '' },
      settings: { grade: 13, attendance: 70, credits: 24, surveyRequired: false, noticeDays: 3 },
      programs: fresh ? [] : ['Arquitectura de Plataformas y Servicios de TI'],
      period: {
        id: fresh ? '' : period,
        start: fresh ? '' : start,
        end: fresh ? '' : end,
        state: fresh ? 'En preparación' : 'Activo',
        admission: fresh ? 'Cerrada' : 'Abierta',
        matricula: fresh ? 'No habilitada' : 'Abierta',
        clases: 'Pendientes',
        notas: 'No habilitado',
        noteDeadline: '2026-12-18',
        regularFrom: '2026-08-03',
        regularTo: '2026-08-21',
        lateFrom: '2026-08-22',
        lateTo: '2026-08-28',
      },
      history: [],
      plan: fresh ? 'Borrador' : 'Aprobado',
      schedule: fresh ? 'Borrador' : 'Publicado',
      offer: fresh ? [] : defaultCourses(),
      accounts,
      students,
      enrollments: e0,
      applicants: fresh
        ? []
        : [
            {
              period,
              id: 'ASP-20262-001',
              dni: '99000110',
              name: 'Daniel Rivas Soto',
              status: 'Ficha generada',
              program: 'Arquitectura de Plataformas y Servicios de TI',
              documents: false,
              admit: false,
              paid: false,
              created: 'Demo',
            },
          ],
      fees: { admission: 60, matricula: 180, tramite: 30 },
      cash: fresh
        ? []
        : [
            {
              id: 'REC-0001',
              type: 'matricula',
              ref: 'MAT-20262-001',
              name: 'Ana Mendoza Rojas',
              amount: 180,
              receipt: '0001',
              state: 'Registrado',
              date: '2026-08-10',
            },
          ],
      cashOpen: !fresh,
      requests: [],
      attendance: {},
      grades: {},
      acts: {},
      official: fresh
        ? {}
        : {
            Matriculas: { state: 'Cargado', detail: 'Padrón de ejemplo' },
            Horarios: { state: 'Cargado', detail: 'Horario de ejemplo' },
          },
      records: {},
      audit: [],
      profile: {},
      permissions: {},
      availability: {},
      session: {},
      lastData: {},
    },
    fresh,
  );
}

function setNewPeriod() {
  const old = clone(db.period);
  let [y, n] = old.id.split('-').map(Number),
    newid = n === 1 ? y + '-2' : y + 1 + '-1';
  if (!y) newid = '2027-1';
  db.history.push({ period: old, offer: clone(db.offer), official: clone(db.official) });
  for (let s of db.students) consolidate(s, old.id);
  db.period = {
    id: newid,
    start: '',
    end: '',
    state: 'En preparación',
    admission: 'Cerrada',
    matricula: 'No habilitada',
    clases: 'Pendientes',
    notas: 'No habilitado',
    noteDeadline: '',
    regularFrom: '',
    regularTo: '',
    lateFrom: '',
    lateTo: '',
  };
  db.date = '';
  db.guide = null;
  db.records['V-ADM-09'] = [];
  db.schedule = 'Borrador';
  db.official = {};
  audit('Nuevo periodo preparado', newid);
  toast('Se preparó ' + newid + '. Conservación del historial completa.');
  goTargetPeriod();
}

function init4(data, fresh) {
  data.date = fresh ? '' : '2026-08-10';
  data.people = data.accounts.map((a) => ({ id: a.id, name: a.name, email: a.email, phone: a.phone }));
  data.offer.forEach((c) => {
    c.program = data.programs[0];
    c.plan = c.cycle === 1 ? 'Plan 2026' : 'Plan 2024';
  });
  data.plans = fresh
    ? []
    : [
        { program: data.programs[0], name: 'Plan 2024' },
        { program: data.programs[0], name: 'Plan 2026' },
      ];
  data.just = [];
  data.work = [];
  data.benefits = [];
  data.rep = [];
  data.changes = [];
  data.issued = [];
  data.directories = {};
  if (fresh) Object.assign(data.period, { regularFrom: '', regularTo: '', lateFrom: '', lateTo: '', noteDeadline: '' });
  else
    data.records['V-ADM-09'] = [
      {
        data: {
          title: 'Admisión 2026-2',
          from: '2026-08-03',
          to: '2026-08-12',
          exam: '2026-08-14',
          instructions: 'Presenta la ficha firmada y los documentos en la institución.',
        },
      },
    ];
  return data;
}

function conv() {
  return db.records['V-ADM-09']?.at(-1)?.data || {};
}

function admOpen() {
  return db.period.admission === 'Abierta' && inside(today(), conv().from, conv().to) && db.programs.length > 0;
}

function extraAdm(d) {
  return (
    pick('Estado civil', 'civil', ['Soltero/a', 'Casado/a', 'Conviviente', 'Divorciado/a', 'Viudo/a'], d.civil) +
    pick('Lengua materna', 'lang', ['Castellano', 'Quechua', 'Aimara', 'Otra'], d.lang) +
    input('Otra lengua', 'langOther', d.langOther) +
    pick('¿Tiene discapacidad?', 'disability', ['Sí', 'No'], d.disability) +
    input('Indique cuál, si corresponde', 'disDetail', d.disDetail)
  );
}

function consolidate(s, period) {
  let e = db.enrollments.find((q) => q.student === s.id && q.period === period && enrolled(q));
  if (!e || s.kind === 'egreso' || s.processed === period) return;
  let p = s.previous,
    passed = [],
    marks = [];
  for (let id of e.courses) {
    let k = period + '|' + id,
      g = db.grades[k]?.[s.id];
    if (!g || db.acts[k]?.state !== 'Publicada') continue;
    let val = noteValue(g);
    marks.push(val);
    if (!s.failed.includes(id)) {
      p.units++;
      p.total += course(id).credits;
    }
    if (val >= db.settings.grade) {
      if (!s.passed?.includes(id)) {
        p.approved++;
        p.credits += course(id).credits;
      }
      passed.push(id);
      s.failed = s.failed.filter((x) => x !== id);
    } else if (!s.failed.includes(id)) s.failed.push(id);
  }
  s.passed = [...new Set([...(s.passed || []), ...passed])];
  if (marks.length) p.grade = +(marks.reduce((a, b) => a + b, 0) / marks.length).toFixed(2);
  p.period = period;
  s.processed = period;
  s.extra = [];
  s.kind = 'continuidad';
  s.survey = false;
  if (!['Retirado', 'Reserva de matrícula', 'Licencia'].includes(s.situation)) {
    let done = db.offer.filter((c) => inPlan(s, c) && c.cycle === s.cycle).every((c) => s.passed.includes(c.id));
    if (done && passed.length && !s.failed.length && s.cycle < 6) {
      s.cycle++;
      s.situation = 'Regular';
    } else if (!done || s.failed.length) {
      s.situation = 'Revisión de continuidad';
      s.academic = false;
    } else s.situation = 'Evaluación de egreso';
  }
}
