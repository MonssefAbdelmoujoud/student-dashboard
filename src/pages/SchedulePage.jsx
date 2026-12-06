import { useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';
import Icon from '../components/Icon.jsx';
import { StatusBadge } from '../components/Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { NOW, SEMESTER, student } from '../data/mock.js';
import { weekDays } from '../lib/schedule.js';
import { daysBetween, semesterWeek, time } from '../lib/dates.js';
import './SchedulePage.css';

// The grid runs from 08:00 to 17:00 in rows of 15 minutes (9 hours x 4 = 36 rows).
const DAY_START = 8 * 60;
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
// "13:45" -> the grid row where that time starts (1 = 08:00, 2 = 08:15, ...).
const rowOf = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h * 60 + m - DAY_START) / 15 + 1;
};

const locale = (lang) => (lang === 'en' ? 'en-GB' : 'nl-BE');

// "Rooster": the full week, Monday to Friday, with the deadlines of each day on top.
export default function SchedulePage() {
  const { t, lang } = useI18n();
  const { tasks } = useOutletContext();

  // The week is kept in the URL (?week=12): the back button returns to the previous week,
  // and a link to a specific week can be shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const thisWeek = semesterWeek();
  const week = Math.min(Math.max(Number(params.get('week')) || thisWeek, 1), SEMESTER.weeks);
  const days = weekDays(week);

  // What the screen reader hears after switching weeks (the grid itself changes silently).
  const [announcement, setAnnouncement] = useState('');

  const dayMonth = (date) => new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short' }).format(date).replace('.', '');
  const range = `${dayMonth(days[0].date)} – ${dayMonth(days[4].date)}`;

  function goTo(target) {
    // viewTransition: the old week cross-fades into the new one.
    setParams(target === thisWeek ? {} : { week: String(target) }, { viewTransition: true });
    setAnnouncement(t('today.week', { week: target }));
  }

  return (
    <>
      <Header
        title={t('nav.schedule')}
        subtitle={`${student.groups.join(' · ')} · ${t('header.week', { week: thisWeek, total: SEMESTER.weeks })}`}
      />

      <Card
        id="week"
        className="schedule"
        title={t('schedule.subtitle', { week, from: dayMonth(days[0].date), to: dayMonth(days[4].date) })}
        action={
          // A group of three buttons; the arrows have a text label for screen readers.
          <div className="week-switch" role="group" aria-label={t('schedule.pick')}>
            <button
              type="button"
              className="button button--secondary week-switch__arrow"
              onClick={() => goTo(week - 1)}
              disabled={week <= 1}
            >
              <Icon name="chevron-left" size="small" />
              <span className="visually-hidden">{t('schedule.prev')}</span>
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => goTo(thisWeek)}
              disabled={week === thisWeek}
            >
              {t('schedule.thisWeek')}
            </button>
            <button
              type="button"
              className="button button--secondary week-switch__arrow"
              onClick={() => goTo(week + 1)}
              disabled={week >= SEMESTER.weeks}
            >
              <Icon name="chevron-right" size="small" />
              <span className="visually-hidden">{t('schedule.next')}</span>
            </button>
          </div>
        }
      >
        <p className="visually-hidden" aria-live="polite">
          {announcement && `${announcement}, ${range}`}
        </p>

        <div className="week">
          {/* The hours along the side. Decoration only: every session says its own times. */}
          <div className="week__times" aria-hidden="true">
            {HOURS.map((h) => (
              <span key={h} style={{ '--row': (h - 8) * 4 + 1 }}>
                {String(h).padStart(2, '0')}:00
              </span>
            ))}
          </div>

          {days.map((d) => (
            <Day key={d.day} day={d} tasks={tasks} />
          ))}
        </div>
      </Card>
    </>
  );
}

// One column of the week: the day name, its deadlines and its sessions.
function Day({ day, tasks }) {
  const { t, lang, pick } = useI18n();
  // "Today" in the demo is the fixed NOW from the mock data (see mock.js).
  const today = daysBetween(day.date, NOW) === 0;
  const weekday = new Intl.DateTimeFormat(locale(lang), { weekday: 'long' }).format(day.date);
  const date = new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short' }).format(day.date).replace('.', '');
  const due = tasks.filter((task) => daysBetween(day.date, new Date(task.due)) === 0);
  const titleId = `day-${day.day}`;

  return (
    // Each day is a named section, so screen reader users can jump from day to day.
    <section className="day" data-today={today} aria-labelledby={titleId}>
      <h3 className="day__title" id={titleId}>
        <span className="day__name">{weekday}</span> <span className="day__date">{date}</span>
        {today && <span className="day__today">{t('schedule.today')}</span>}
      </h3>

      {due.length > 0 && (
        <ul role="list" className="day__deadlines" aria-label={t('schedule.deadlines', { day: weekday })}>
          {due.map((task) => (
            <li key={task.id} className="day__deadline" data-done={task.status === 'submitted'}>
              <Icon name={task.status === 'submitted' ? 'circle-check' : 'checklist'} size="small" />
              <Link to="/taken" viewTransition>
                {pick(task.title)}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {day.sessions.length > 0 ? (
        // An ordered list: the sessions of a day have a fixed order in time.
        <ol role="list" className="day__sessions">
          {day.sessions.map((s) => (
            <li
              key={`${s.courseId}-${s.start}`}
              className="session"
              data-state={s.state}
              data-lane={s.lane}
              // The grid rows this session covers, e.g. 13:45-16:45 = rows 24 to 36.
              style={{ '--from': rowOf(s.start), '--to': rowOf(s.end) }}
            >
              <p className="session__course">
                <Link to={`/vakken/${s.courseId}`} viewTransition>
                  {s.course.name}
                </Link>
                {s.state === 'past' && <span className="visually-hidden"> ({t('today.past')})</span>}
              </p>
              <p className="session__meta">
                <time dateTime={s.startAt.toISOString()}>{time(s.startAt, lang)}</time>–
                <time dateTime={s.endAt.toISOString()}>{time(s.endAt, lang)}</time>
              </p>
              <p className="session__meta">
                {t(`type.${s.type}`)} · {s.room}
                {s.course.year === 1 && (
                  <>
                    {' · '}
                    <span className="nowrap">{s.group}</span>
                  </>
                )}
              </p>
              {s.clash && <StatusBadge status="overlap" />}
            </li>
          ))}
        </ol>
      ) : (
        <p className="day__empty">{t('schedule.noClasses')}</p>
      )}
    </section>
  );
}
