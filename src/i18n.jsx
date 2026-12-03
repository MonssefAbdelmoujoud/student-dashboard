// Dutch / English texts. The Figma design is in Dutch; the website also offers
// English because many international students follow MCT.
//
// Why JavaScript: HTML has no built-in way to swap all texts of a page,
// so the language is kept in React state and every component reads from it.
import { createContext, useContext, useEffect, useState } from 'react';

const strings = {
  nl: {
    'skip': 'Naar de inhoud',
    'nav.label': 'Hoofdnavigatie',
    'nav.overview': 'Overzicht',
    'nav.schedule': 'Rooster',
    'nav.courses': 'Vakken',
    'nav.tasks': 'Taken',
    'nav.results': 'Resultaten',
    'nav.messages': 'Berichten',
    'nav.settings': 'Instellingen',
    'nav.profile': 'Profiel',
    'greeting.morning': 'Goeiemorgen',
    'greeting.afternoon': 'Goeiemiddag',
    'greeting.evening': 'Goeienavond',
    'header.week': 'week {week} van {total}',
    'search.label': 'Zoeken',
    'search.placeholder': 'Zoek een vak, taak of lokaal',
    'search.placeholderShort': 'Zoek een vak of taak',
    'lang.label': 'Taal',
    'settings.title': 'Instellingen',
    'settings.theme': 'Thema',
    'settings.system': 'Systeem',
    'settings.light': 'Licht',
    'settings.dark': 'Donker',
    'settings.close': 'Sluiten',
    'section.today': 'Vandaag',
    'section.deadlines': 'Deadlines',
    'section.credits': 'Studiepunten',
    'section.workload': 'Drukte per week',
    'section.messages': 'Berichten',
    'section.courses': 'Mijn vakken',
    'action.fullSchedule': 'Volledig rooster',
    'action.allTasks': 'Alles bekijken',
    'action.allMessages': 'Alle',
    'action.allCourses': 'Alle vakken',
    'year': 'Jaar {year}',
    'status.todo': 'Te doen',
    'status.submitted': 'Ingediend',
    'status.late': 'Te laat',
    'status.overlap': 'Overlap',
    'type.les': 'Les',
    'type.labo': 'Labo',
    'type.examen': 'Examen',
    'today.next': 'Volgende les',
    'today.now': 'Nu bezig',
    'today.until': 'tot {time}',
    'today.done': 'Geen lessen meer vandaag.',
    'today.none': 'Vandaag heb je geen les.',
    'today.break': 'Middagpauze',
    'today.earlier': 'Eerder vandaag: {list}',
    'today.past': 'afgelopen',
    'today.clashWith': 'botst met {course}',
    'today.week': 'Week {week}',
    'tasks.open': '{count} open',
    'tasks.filter': 'Filter op jaar',
    'tasks.all': 'Alles',
    'tasks.done': 'Afgewerkt ({count})',
    'tasks.submittedOn': 'ingediend {date}',
    'tasks.empty': 'Geen open taken gevonden.',
    'tasks.emptyFilter': 'Geen open taken voor dit jaar.',
    'tasks.announceDone': '{title} afgewerkt.',
    'tasks.announceUndo': '{title} terug op te doen.',
    'credits.earned': 'Behaald',
    'credits.inProgress': 'Bezig dit semester',
    'credits.inProgressShort': 'Bezig',
    'credits.remaining': 'Nog te doen',
    'credits.of': '/ {total} SP',
    'credits.label': '{earned} van {total} studiepunten behaald, {inProgress} bezig dit semester, {remaining} nog te doen.',
    'workload.busiest': 'Drukste week: week {week} — {deadlines} deadlines en {exams} examen',
    'workload.busiestPlural': 'Drukste week: week {week} — {deadlines} deadlines en {exams} examens',
    'workload.less': 'Minder',
    'workload.more': 'Meer',
    'workload.thisWeek': 'Week {week} = deze week',
    'workload.caption': 'Aantal deadlines en examens per dag, per week van het semester',
    'workload.week': 'Week',
    'workload.total': 'Totaal',
    'workload.cell': 'Week {week}, {day}: {count}',
    'days.short': 'ma,di,wo,do,vr',
    'messages.unread': 'Ongelezen',
    'messages.yesterday': 'gisteren',
    'courses.lecturer': 'Docent',
    'courses.next': 'Volgende les',
    'courses.pe': 'Permanente evaluatie',
    'courses.moments': 'Lesmomenten',
    'courses.assessment': 'Evaluatie',
    'courses.exam': 'Examen',
    'courses.openTasks': 'Deadlines voor dit vak',
    'courses.examPeriod': '(januari)',
    'courses.noTasks': 'Geen open taken.',
    'courses.more': 'Meer over {course}',
    'courses.swipe': 'Swipe voor meer vakken',
    'courses.empty': 'Geen vakken gevonden.',
    'courses.summary': '{count} vakken · {credits} SP',
    'search.results': '{count} resultaten voor “{query}”',
  },
  en: {
    'skip': 'Skip to content',
    'nav.label': 'Main navigation',
    'nav.overview': 'Overview',
    'nav.schedule': 'Schedule',
    'nav.courses': 'Courses',
    'nav.tasks': 'Tasks',
    'nav.results': 'Results',
    'nav.messages': 'Messages',
    'nav.settings': 'Settings',
    'nav.profile': 'Profile',
    'greeting.morning': 'Good morning',
    'greeting.afternoon': 'Good afternoon',
    'greeting.evening': 'Good evening',
    'header.week': 'week {week} of {total}',
    'search.label': 'Search',
    'search.placeholder': 'Search a course, task or room',
    'search.placeholderShort': 'Search a course or task',
    'lang.label': 'Language',
    'settings.title': 'Settings',
    'settings.theme': 'Theme',
    'settings.system': 'System',
    'settings.light': 'Light',
    'settings.dark': 'Dark',
    'settings.close': 'Close',
    'section.today': 'Today',
    'section.deadlines': 'Deadlines',
    'section.credits': 'Study credits',
    'section.workload': 'Workload per week',
    'section.messages': 'Messages',
    'section.courses': 'My courses',
    'action.fullSchedule': 'Full schedule',
    'action.allTasks': 'View all',
    'action.allMessages': 'All',
    'action.allCourses': 'All courses',
    'year': 'Year {year}',
    'status.todo': 'To do',
    'status.submitted': 'Submitted',
    'status.late': 'Late',
    'status.overlap': 'Overlap',
    'type.les': 'Lesson',
    'type.labo': 'Lab',
    'type.examen': 'Exam',
    'today.next': 'Next class',
    'today.now': 'In progress',
    'today.until': 'until {time}',
    'today.done': 'No more classes today.',
    'today.none': 'No classes today.',
    'today.break': 'Lunch break',
    'today.earlier': 'Earlier today: {list}',
    'today.past': 'finished',
    'today.clashWith': 'clashes with {course}',
    'today.week': 'Week {week}',
    'tasks.open': '{count} open',
    'tasks.filter': 'Filter by year',
    'tasks.all': 'All',
    'tasks.done': 'Done ({count})',
    'tasks.submittedOn': 'submitted {date}',
    'tasks.empty': 'No open tasks found.',
    'tasks.emptyFilter': 'No open tasks for this year.',
    'tasks.announceDone': '{title} done.',
    'tasks.announceUndo': '{title} back to to do.',
    'credits.earned': 'Earned',
    'credits.inProgress': 'In progress this semester',
    'credits.inProgressShort': 'In progress',
    'credits.remaining': 'Still to do',
    'credits.of': '/ {total} SP',
    'credits.label': '{earned} of {total} study credits earned, {inProgress} in progress this semester, {remaining} still to do.',
    'workload.busiest': 'Busiest week: week {week} — {deadlines} deadlines and {exams} exam',
    'workload.busiestPlural': 'Busiest week: week {week} — {deadlines} deadlines and {exams} exams',
    'workload.less': 'Less',
    'workload.more': 'More',
    'workload.thisWeek': 'Week {week} = this week',
    'workload.caption': 'Number of deadlines and exams per day, per week of the semester',
    'workload.week': 'Week',
    'workload.total': 'Total',
    'workload.cell': 'Week {week}, {day}: {count}',
    'days.short': 'Mon,Tue,Wed,Thu,Fri',
    'messages.unread': 'Unread',
    'messages.yesterday': 'yesterday',
    'courses.lecturer': 'Lecturer',
    'courses.next': 'Next class',
    'courses.pe': 'Continuous assessment',
    'courses.moments': 'Class times',
    'courses.assessment': 'Assessment',
    'courses.exam': 'Exam',
    'courses.openTasks': 'Deadlines for this course',
    'courses.examPeriod': '(January)',
    'courses.noTasks': 'No open tasks.',
    'courses.more': 'More about {course}',
    'courses.swipe': 'Swipe for more courses',
    'courses.empty': 'No courses found.',
    'courses.summary': '{count} courses · {credits} SP',
    'search.results': '{count} results for “{query}”',
  },
};

const I18nContext = createContext(null);

// First visit: use the browser language (Dutch if it starts with "nl", otherwise English).
// After that: the language the student picked, remembered in localStorage.
function initialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'nl' || saved === 'en') return saved;
  } catch {
    /* storage can be blocked (private mode); fall back to the browser language */
  }
  return navigator.language?.toLowerCase().startsWith('nl') ? 'nl' : 'en';
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    // <html lang>: screen readers switch pronunciation, and the browser hyphenates correctly.
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('lang', lang);
    } catch {
      /* ignore: the choice just isn't remembered */
    }
  }, [lang]);

  // t('header.week', { week: 11 }) -> "week 11 van 13": fills in the {placeholders}.
  const t = (key, vars = {}) =>
    (strings[lang][key] ?? key).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');

  // pick({ nl: 'Labo', en: 'Lab' }) -> the text in the current language.
  const pick = (text) => (typeof text === 'string' ? text : text[lang]);

  return <I18nContext.Provider value={{ lang, setLang, t, pick }}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
