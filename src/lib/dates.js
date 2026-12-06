// Date helpers. All formatting uses the browser's built-in Intl API,
// so day and month names are correct in both Dutch and English without a library.
import { NOW, SEMESTER } from '../data/mock.js';

const locale = (lang) => (lang === 'en' ? 'en-GB' : 'nl-BE');
const DAY_MS = 24 * 60 * 60 * 1000;

// Midnight of a date, so we can count whole days between two dates.
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const daysBetween = (from, to) =>
  Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);

// "week 11 van 13": which semester week a date falls in.
export const semesterWeek = (date = NOW) =>
  Math.floor(daysBetween(SEMESTER.start, date) / 7) + 1;

// "Woensdag 2 december"
export const longDate = (date, lang) => {
  const s = new Intl.DateTimeFormat(locale(lang), { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
};

// "wo 9 dec"
export const shortDate = (date, lang) =>
  new Intl.DateTimeFormat(locale(lang), { weekday: 'short', day: 'numeric', month: 'short' })
    .format(date)
    .replaceAll('.', '');

// "13:45"
export const time = (date, lang) =>
  new Intl.DateTimeFormat(locale(lang), { hour: '2-digit', minute: '2-digit' }).format(date);

// "morgen", "over 2 dagen", "gisteren": relative day, written out by Intl.
export const relativeDays = (date, lang, from = NOW) =>
  new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(daysBetween(from, date), 'day');

// "over 35 min": minutes until a moment, in the short style.
export const relativeMinutes = (date, lang, from = NOW) =>
  new Intl.RelativeTimeFormat(lang, { style: 'short' })
    .format(Math.round((date - from) / 60000), 'minute')
    .replace(/\.$/, ''); // Dutch adds a period after "min."

// Machine-readable value for <time datetime="...">, so the date is unambiguous for software.
export const isoDate = (date) => date.toISOString();

// "08:30" on a given day -> a real Date.
export const atTime = (day, hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
};

// Greeting by time of day.
export const greetingKey = (date = NOW) => {
  const h = date.getHours();
  if (h < 12) return 'greeting.morning';
  if (h < 18) return 'greeting.afternoon';
  return 'greeting.evening';
};

// Weekday name of a timetable day (1 = Monday): "Ma" / "Mon".
// A date in a known week is used just to let Intl write the name: 2026-11-30 is a Monday.
export const weekdayName = (day, lang, style = 'short') => {
  const s = new Intl.DateTimeFormat(locale(lang), { weekday: style }).format(new Date(2026, 10, 29 + day)).replace('.', '');
  return s.charAt(0).toUpperCase() + s.slice(1);
};
