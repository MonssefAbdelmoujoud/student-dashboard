import { Link, useOutletContext } from 'react-router';
import Header from '../components/Header.jsx';
import Icon from '../components/Icon.jsx';
import { YearTag } from '../components/Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { courses, tracks } from '../data/mock.js';
import { nextSessionOf, slotsOf } from '../lib/schedule.js';
import { weekdayName } from '../lib/dates.js';
import '../components/Courses.css';
import './CoursesPage.css';

// "Vakken": all courses of this semester. Each card opens the page of that course.
// The cards look the same as on the dashboard (same classes, same subgrid), but here
// the course name is a link to a new page instead of a button that expands the card.
export default function CoursesPage() {
  const { t } = useI18n();
  const { query, setQuery } = useOutletContext();
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);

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
    <>
      <Header
        title={t('nav.courses')}
        subtitle={t('courses.pageSubtitle', { count: courses.length, credits: totalCredits })}
        search
        query={query}
        onQueryChange={setQuery}
      />

      {shown.length > 0 ? (
        <ul role="list" className="course-grid course-grid--page">
          {shown.map((course) => (
            <CourseLinkCard key={course.id} course={course} />
          ))}
        </ul>
      ) : (
        <p className="empty">{t('courses.empty')}</p>
      )}
    </>
  );
}

function CourseLinkCard({ course }) {
  const { t, lang, pick } = useI18n();
  const next = nextSessionOf(course.id);
  const labelId = `course-${course.id}-pe`;
  const { pe, exam } = course.assessment;

  return (
    // Same view-transition-name as the card on the dashboard: when you go from the
    // dashboard to this page, each card moves from its old place to its new one.
    <li className="course" style={{ viewTransitionName: `course-${course.id}` }}>
      <p className="course__tags">
        <YearTag year={course.year} />
        <span className="course__track">{pick(tracks[course.track])}</span>
      </p>

      {/* The name is the link; .course__toggle's ::after stretches it over the whole card. */}
      <h2 className="course__name">
        <Link className="course__toggle course__link" to={`/vakken/${course.id}`} viewTransition>
          {course.name}
          <Icon name="chevron-right" size="small" className="course__chevron" />
        </Link>
      </h2>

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
            {weekdayName(next.day, lang)} {next.start} · {next.room}
            {course.year === 1 && ` · ${course.group}`}
          </time>
        )}
      </p>

      <div className="course__progress">
        <span id={labelId}>{t('courses.pe')}</span>
        <span className="tabular">{course.progress}%</span>
        <progress className="progress" max="100" value={course.progress} aria-labelledby={labelId}>
          {course.progress}%
        </progress>
      </div>

      <p className="course__text">
        {course.credits} SP · {t('courses.assessment')}: PE {pe}%{exam > 0 && ` · ${t('courses.exam')} ${exam}%`}
      </p>
    </li>
  );
}
