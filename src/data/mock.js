// Mock data for the dashboard (the assignment allows mock data; no backend).
// Persona: Yasmine, MCT Next Web Developer, semester 3 on an individual track:
// the 5 semester-3 courses (group 2MCT-A) + the Computer Networks retake (group 1MCT-C).
//
// Texts that a person reads are stored in both languages: { nl, en }.

// The dashboard is shown at a fixed moment, so the demo always looks the same
// (next class "in 35 min", the clash this afternoon...). In a real app this would be new Date().
export const NOW = new Date('2026-12-02T13:10:00'); // Wednesday, week 11

// Week 1 of the semester starts on this Monday; used to compute "week 11 of 13".
export const SEMESTER = { start: new Date('2026-09-21T00:00:00'), weeks: 13 };

export const student = {
  firstName: 'Yasmine',
  lastName: 'Benali',
  initials: 'YB',
  groups: ['2MCT-A', '1MCT-C'],
  programme: 'MCT · Next Web Developer',
};

// Study credits (SP = studiepunten). Earned + in progress + remaining = required.
export const credits = {
  earned: 48,
  inProgress: 36,
  required: 180,
  note: {
    nl: 'Data Science (6 SP, jaar 1) volgt in semester 4.',
    en: 'Data Science (6 SP, year 1) follows in semester 4.',
  },
};

// Learning tracks of the programme, shown as a text label on the course cards
// (text, not a color: the design checklist allows max 2 main colors).
export const tracks = {
  development: { nl: 'Development', en: 'Development' },
  design: { nl: 'Design', en: 'Design' },
  netsec: { nl: 'Netwerken & security', en: 'Networks & security' },
  datacloud: { nl: 'Data & cloud', en: 'Data & cloud' },
  projects: { nl: 'Projecten', en: 'Projects' },
};

// The courses Yasmine takes this semester.
// progress = % of the permanent evaluation (PE) done so far.
// assessment = how the final score is made up.
export const courses = [
  {
    id: 'aidse',
    name: 'AI-Driven Software Engineering',
    year: 2,
    credits: 6,
    track: 'development',
    lecturer: 'K. Vermeulen',
    group: '2MCT-A',
    progress: 45,
    assessment: { pe: 40, exam: 60 },
  },
  {
    id: 'id',
    name: 'Interaction Design',
    year: 2,
    credits: 6,
    track: 'design',
    lecturer: 'L. De Smet',
    group: '2MCT-A',
    progress: 70,
    assessment: { pe: 100, exam: 0 },
  },
  {
    id: 'sec',
    name: 'Security',
    year: 2,
    credits: 6,
    track: 'netsec',
    lecturer: 'J. Peeters',
    group: '2MCT-A',
    progress: 60,
    assessment: { pe: 40, exam: 60 },
  },
  {
    id: 'cloud',
    name: 'Cloud & AI Services',
    year: 2,
    credits: 6,
    track: 'datacloud',
    lecturer: 'S. Claes',
    group: '2MCT-A',
    progress: 30,
    assessment: { pe: 40, exam: 60 },
  },
  {
    id: 'tp',
    name: 'Team Project',
    year: 2,
    credits: 6,
    track: 'projects',
    lecturer: 'T. Wouters',
    group: '2MCT-A',
    progress: 55,
    assessment: { pe: 100, exam: 0 },
  },
  {
    id: 'cn',
    name: 'Computer Networks',
    year: 1,
    credits: 6,
    track: 'netsec',
    lecturer: 'M. Janssens',
    group: '1MCT-C', // the retake: a first-year group, so a different timetable
    progress: 40,
    assessment: { pe: 30, exam: 70 },
  },
];

// Weekly timetable. day: 1 = Monday ... 5 = Friday. type: les (lesson), labo (lab), examen.
// Wednesday afternoon has the built-in clash: Security lab and Computer Networks lab
// are both 13:45–16:45, because they belong to two different class groups.
export const timetable = [
  { courseId: 'aidse', day: 1, start: '08:30', end: '10:30', room: 'A.1.12', type: 'les', group: '2MCT-A' },
  { courseId: 'aidse', day: 3, start: '08:30', end: '10:30', room: 'A.1.12', type: 'les', group: '2MCT-A' },
  { courseId: 'id', day: 3, start: '10:45', end: '12:45', room: 'B.1.05', type: 'les', group: '2MCT-A' },
  { courseId: 'sec', day: 3, start: '13:45', end: '16:45', room: 'B.2.04', type: 'labo', group: '2MCT-A' },
  { courseId: 'cn', day: 3, start: '13:45', end: '16:45', room: 'B.0.11', type: 'labo', group: '1MCT-C' },
  { courseId: 'cloud', day: 4, start: '08:30', end: '10:30', room: 'A.2.10', type: 'les', group: '2MCT-A' },
  { courseId: 'sec', day: 4, start: '10:45', end: '12:45', room: 'B.2.04', type: 'les', group: '2MCT-A' },
  { courseId: 'cn', day: 4, start: '13:45', end: '15:45', room: 'B.0.08', type: 'les', group: '1MCT-C' },
  { courseId: 'tp', day: 5, start: '09:00', end: '12:00', room: 'Lab 3', type: 'labo', group: '2MCT-A' },
  { courseId: 'id', day: 5, start: '13:00', end: '15:00', room: 'B.1.05', type: 'labo', group: '2MCT-A' },
];

// Tasks and deadlines. status: todo | submitted | late.
export const tasks = [
  {
    id: 't1',
    courseId: 'cn',
    title: { nl: 'Labo 4 · subnetting', en: 'Lab 4 · subnetting' },
    due: '2026-12-03T23:59',
    status: 'todo',
  },
  {
    id: 't2',
    courseId: 'tp',
    title: { nl: 'Sprint review', en: 'Sprint review' },
    due: '2026-12-04T09:00',
    status: 'todo',
  },
  {
    id: 't3',
    courseId: 'sec',
    title: { nl: 'Labo 5 · firewall rules', en: 'Lab 5 · firewall rules' },
    due: '2026-12-07T23:59',
    status: 'todo',
  },
  {
    id: 't4',
    courseId: 'id',
    title: { nl: 'Prototype usertest', en: 'Prototype user test' },
    due: '2026-12-09T09:00',
    status: 'todo',
  },
  {
    id: 't5',
    courseId: 'cloud',
    title: { nl: 'Opdracht 3 · Azure Functions', en: 'Assignment 3 · Azure Functions' },
    due: '2026-12-10T23:59',
    status: 'todo',
  },
  {
    id: 't7',
    courseId: 'sec',
    title: { nl: 'Paper: threat model', en: 'Paper: threat model' },
    due: '2026-12-18T23:59',
    status: 'todo',
  },
  {
    id: 't6',
    courseId: 'id',
    title: { nl: 'Reflectie week 10', en: 'Reflection week 10' },
    due: '2026-11-30T23:59',
    status: 'submitted',
    submittedAt: '2026-11-30T21:40',
  },
];

// Announcements and messages. date is when it was sent; read = already opened; body = the full text.
export const messages = [
  {
    id: 'm1',
    courseId: 'sec',
    from: 'J. Peeters',
    title: { nl: 'Lokaalwijziging labo Security', en: 'Room change Security lab' },
    date: '2026-12-02T09:12',
    read: false,
    body: {
      nl: 'Het labo van vanmiddag (13:45) gaat door in B.2.04 in plaats van B.2.06: daar werkt de netwerkkast niet. Neem je laptop en een netwerkkabel mee. Volg je Computer Networks in 1MCT-C, dan mag je dat labo inhalen op donderdag om 16:00.',
      en: "This afternoon's lab (13:45) takes place in B.2.04 instead of B.2.06: the network cabinet there is down. Bring your laptop and a network cable. If you take Computer Networks with 1MCT-C, you can make up that lab on Thursday at 16:00.",
    },
  },
  {
    id: 'm2',
    courseId: 'tp',
    from: 'T. Wouters',
    title: { nl: 'Feedback sprint 3 staat online', en: 'Sprint 3 feedback is online' },
    date: '2026-12-01T16:30',
    read: false,
    body: {
      nl: 'De feedback op sprint 3 staat bij jullie team op Leho. Lees ze samen voor de sprint review van vrijdag en noteer per punt wat jullie aanpassen. De demo blijft 10 minuten per team.',
      en: "The sprint 3 feedback is posted under your team on Leho. Read it together before Friday's sprint review and note what you will change for each point. The demo is still 10 minutes per team.",
    },
  },
  {
    id: 'm3',
    courseId: null,
    from: 'Studentensecretariaat',
    title: { nl: 'Inschrijven examenrooster januari', en: 'Sign up for the January exam schedule' },
    date: '2026-11-30T10:00',
    read: true,
    body: {
      nl: 'Studenten met een geïndividualiseerd traject kiezen hun examenmomenten zelf. Schrijf je in vóór 11 december. Overlappen twee examens, meld het dan bij het studentensecretariaat.',
      en: 'Students on an individual track choose their own exam slots. Sign up before 11 December. If two exams overlap, report it to student administration.',
    },
  },
];

// Workload per week: the number of deadlines + exams per weekday (Mon–Fri),
// for the "Drukte per week" heatmap. Index 0 = week 1.
export const workload = [
  [0, 0, 1, 0, 1],
  [1, 0, 0, 0, 1],
  [0, 1, 0, 1, 0],
  [0, 0, 2, 0, 1],
  [1, 0, 1, 0, 1],
  [0, 1, 0, 2, 1],
  [0, 0, 1, 0, 0],
  [1, 0, 1, 1, 0],
  [1, 2, 0, 1, 2],
  [0, 1, 0, 0, 2],
  [1, 0, 2, 1, 1],
  [1, 0, 3, 1, 2],
  [0, 1, 0, 4, 0],
];

// Exams per week (included in the workload numbers above).
export const examsPerWeek = { 12: 1, 13: 2 };
