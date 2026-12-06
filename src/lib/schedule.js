// Timetable logic: today's classes, clashes, and the next class per course.
import { NOW, SEMESTER, timetable, courses } from '../data/mock.js';
import { atTime } from './dates.js';

export const courseById = Object.fromEntries(courses.map((c) => [c.id, c]));

// Turns a weekly slot into a real session on a given date (with start/end as Date objects).
const toSession = (slot, date) => ({
  ...slot,
  course: courseById[slot.courseId],
  startAt: atTime(date, slot.start),
  endAt: atTime(date, slot.end),
});

const overlaps = (a, b) => a.startAt < b.endAt && b.startAt < a.endAt;

// Today's sessions, sorted by start time, each with:
// - state: 'past' | 'now' | 'next'
// - clash: true when another session overlaps it (two class groups, one student)
export function todaysSessions(now = NOW) {
  const sessions = timetable
    .filter((slot) => slot.day === now.getDay()) // getDay(): 0 = Sunday, 3 = Wednesday
    .map((slot) => toSession(slot, now))
    .sort((a, b) => a.startAt - b.startAt);

  return sessions.map((s) => ({
    ...s,
    state: s.endAt <= now ? 'past' : s.startAt <= now ? 'now' : 'next',
    clash: sessions.some((other) => other !== s && overlaps(s, other)),
  }));
}

// Gaps of 30 minutes or more between two classes, shown as a break in the timeline.
export function breaks(sessions) {
  const result = [];
  for (let i = 1; i < sessions.length; i++) {
    const prevEnd = sessions[i - 1].endAt;
    const start = sessions[i].startAt;
    if (start - prevEnd >= 30 * 60 * 1000) result.push({ afterIndex: i - 1, from: prevEnd, to: start });
  }
  return result;
}

// The next time a course meets, looking up to one week ahead (for the course cards).
export function nextSessionOf(courseId, now = NOW) {
  for (let offset = 0; offset <= 7; offset++) {
    const date = new Date(now);
    date.setDate(now.getDate() + offset);
    const found = timetable
      .filter((slot) => slot.courseId === courseId && slot.day === date.getDay())
      .map((slot) => toSession(slot, date))
      .filter((s) => s.startAt > now)
      .sort((a, b) => a.startAt - b.startAt)[0];
    if (found) return found;
  }
  return null;
}

// All weekly slots of one course (for the expanded course card).
export const slotsOf = (courseId) =>
  timetable.filter((slot) => slot.courseId === courseId).sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));

// The Monday of a semester week (week 1 starts on SEMESTER.start).
export function mondayOf(week) {
  const d = new Date(SEMESTER.start);
  d.setDate(d.getDate() + (week - 1) * 7);
  return d;
}

// The 5 days (Mon–Fri) of a semester week, for the Rooster page. Each session gets:
// - state: 'past' | 'now' | 'next', like on the dashboard;
// - clash + lane: two sessions at the same time are drawn side by side,
//   lane 1 = left half, lane 2 = right half, lane 0 = the full width.
export function weekDays(week, now = NOW) {
  const monday = mondayOf(week);
  return [1, 2, 3, 4, 5].map((day) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + day - 1);
    const sessions = timetable
      .filter((slot) => slot.day === day)
      .map((slot) => toSession(slot, date))
      .sort((a, b) => a.startAt - b.startAt);
    return {
      day,
      date,
      sessions: sessions.map((s, i) => {
        const other = sessions.findIndex((o) => o !== s && overlaps(s, o));
        return {
          ...s,
          state: s.endAt <= now ? 'past' : s.startAt <= now ? 'now' : 'next',
          clash: other !== -1,
          lane: other === -1 ? 0 : other > i ? 1 : 2,
        };
      }),
    };
  });
}
