import { useState } from 'react';
import { Link } from 'react-router';
import Card, { CardLink } from './Card.jsx';
import Icon from './Icon.jsx';
import { YearTag } from './Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { courses, tracks } from '../data/mock.js';
import { nextSessionOf, slotsOf } from '../lib/schedule.js';
import { shortDate } from '../lib/dates.js';
import { withViewTransition } from '../lib/viewTransition.js';
import './Courses.css';

// "Mijn vakken": one card per course. Interaction 2 lives here: a card expands inline.
export default function Courses({ query, tasks }) {
  const { t } = useI18n();
  // Only one card is open at a time; null = all closed.
  const [openId, setOpenId] = useState(null);

  // Open/close inside a view transition: the browser animates the opened card AND
  // the cards that have to move aside (each card has its own view-transition-name).
  const toggle = (id) => withViewTransition(() => setOpenId((current) => (current === id ? null : id)));

  // Search (from the header): course name, lecturer or one of its rooms.
  const q = query.trim().toLowerCase();
  const shown = courses.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.lecturer.toLowerCase().includes(q) ||
      slotsOf(c.id).some((s) => s.room.toLowerCase().includes(q)),
  );

  return (
    <Card
      id="vakken"
      className="area-courses courses"
      title={t('section.courses')}
      action={<CardLink to="/vakken" label={t('action.allCourses')} />}
    >
      {shown.length > 0 ? (
        <ul role="list" className="course-grid">
          {shown.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              open={openId === course.id}
              onToggle={() => toggle(course.id)}
              tasks={tasks.filter((task) => task.courseId === course.id && task.status !== 'submitted')}
            />
          ))}
        </ul>
      ) : (
        <p className="empty">{t('courses.empty')}</p>
      )}
      <p className="courses__swipe" aria-hidden="true">
        {t('courses.swipe')}
      </p>
    </Card>
  );
}

function CourseCard({ course, open, onToggle, tasks }) {
  const { t, lang, pick } = useI18n();
  const next = nextSessionOf(course.id);
  const detailId = `course-${course.id}-detail`;
  const labelId = `course-${course.id}-pe`;
  const weekday = (day) => {
    // A date in a known week, just to let Intl write the weekday name: 2026-11-30 is a Monday.
    const d = new Date(2026, 10, 29 + day);
    const s = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'nl-BE', { weekday: 'short' }).format(d).replace('.', '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  return (
    <li
      className="course"
      data-open={open}
      // Unique name per card for the view transition (see Courses.css).
      style={{ viewTransitionName: `course-${course.id}` }}
      // Escape closes the open card when the focus is inside it.
      onKeyDown={(e) => open && e.key === 'Escape' && onToggle()}
    >
      <p className="course__tags">
        <YearTag year={course.year} />
        <span className="course__track">{pick(tracks[course.track])}</span>
      </p>

      {/* The course name is the button: aria-expanded tells screen readers if the card is
          open, aria-controls points to the part that opens. Its ::after covers the whole card,
          so the full card is clickable while there is still just one button. */}
      <h3 className="course__name">
        <button
          type="button"
          className="course__toggle"
          aria-expanded={open}
          aria-controls={detailId}
          onClick={onToggle}
        >
          {course.name}
          <Icon name="chevron-down" size="small" className="course__chevron" />
        </button>
      </h3>

      <p className="course__line">
        <Icon name="user" size="small" />
        <span className="visually-hidden">{t('courses.lecturer')}: </span>
        {course.lecturer}
      </p>

      <p className="course__line">
        <Icon name="clock" size="small" />
        <span className="visually-hidden">{t('courses.next')}: </span>
        {next && (
          <time dateTime={next.startAt.toISOString()}>
            {weekday(next.day)} {next.start} · {next.room}
            {course.year === 1 && ` · ${course.group}`}
          </time>
        )}
      </p>

      <div className="course__progress">
        <span id={labelId}>{t('courses.pe')}</span>
        <span className="tabular">{course.progress}%</span>
        {/* Native <progress>: screen readers announce "45%" with the label above. */}
        <progress className="progress" max="100" value={course.progress} aria-labelledby={labelId}>
          {course.progress}%
        </progress>
      </div>

      {/* The extra content. "hidden" removes it from view and from the accessibility tree. */}
      <div id={detailId} className="course__detail" hidden={!open}>
        <section>
          <h4 className="course__subtitle">{t('courses.moments')}</h4>
          <ul role="list" className="course__list">
            {slotsOf(course.id).map((s) => (
              <li key={`${s.day}-${s.start}`}>
                {weekday(s.day)} {s.start}–{s.end} · {t(`type.${s.type}`)} · {s.room}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h4 className="course__subtitle">{t('courses.assessment')}</h4>
          {/* A small stacked bar with the same split written next to it. */}
          <div className="split" aria-hidden="true">
            <span className="split__pe" style={{ flexGrow: course.assessment.pe }} />
            {course.assessment.exam > 0 && <span className="split__exam" style={{ flexGrow: course.assessment.exam }} />}
          </div>
          <p className="course__text">
            {t('courses.pe')} {course.assessment.pe}%
            {course.assessment.exam > 0 && ` · ${t('courses.exam')} ${course.assessment.exam}% ${t('courses.examPeriod')}`}
          </p>
        </section>

        <section>
          <h4 className="course__subtitle">{t('courses.openTasks')}</h4>
          {tasks.length > 0 ? (
            <ul role="list" className="course__list">
              {tasks.map((task) => (
                <li key={task.id}>
                  {pick(task.title)} · <time dateTime={task.due}>{shortDate(new Date(task.due), lang)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="course__text">{t('courses.noTasks')}</p>
          )}
        </section>

        {/* The full course page (all tasks, messages, timetable) is one click further. */}
        <Link className="button button--secondary course__more" to={`/vakken/${course.id}`} viewTransition>
          {t('courses.more', { course: course.name })}
          <Icon name="chevron-right" size="small" />
        </Link>
      </div>
    </li>
  );
}

