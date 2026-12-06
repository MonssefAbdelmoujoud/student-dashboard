import { useOutletContext, useParams } from 'react-router';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';
import TaskRow from '../components/TaskRow.jsx';
import { MessageItem } from '../components/Messages.jsx';
import { useI18n } from '../i18n.jsx';
import { tracks } from '../data/mock.js';
import { courseById, nextSessionOf, slotsOf } from '../lib/schedule.js';
import { shortDate, weekdayName } from '../lib/dates.js';
import { useTaskToggle } from '../lib/useTaskToggle.js';
import NotFoundPage from './NotFoundPage.jsx';
import '../components/Courses.css';
import './CoursePage.css';

// The page of one course (/vakken/sec): everything about it in one place.
export default function CoursePage() {
  const { courseId } = useParams(); // "sec" from the URL
  const course = courseById[courseId];
  if (!course) return <NotFoundPage />;
  // key: a fresh page (and fresh "leaving" state) when you go from one course to another.
  return <CourseDetail key={course.id} course={course} />;
}

function CourseDetail({ course }) {
  const { t, lang, pick } = useI18n();
  const { tasks, setTasks, messages } = useOutletContext();
  const { leaving, announcement, toggle } = useTaskToggle(setTasks, '#vak-taken');

  const next = nextSessionOf(course.id);
  const { pe, exam } = course.assessment;
  const own = tasks.filter((task) => task.courseId === course.id);
  const open = own.filter((task) => task.status !== 'submitted').sort((a, b) => new Date(a.due) - new Date(b.due));
  const done = own.filter((task) => task.status === 'submitted');
  const news = messages.filter((m) => m.courseId === course.id);

  return (
    <>
      <Header
        title={course.name}
        subtitle={`${t('year', { year: course.year })} · ${pick(tracks[course.track])} · ${course.credits} SP`}
        back={{ to: '/vakken', label: t('action.allCourses') }}
      />

      <div className="dashboard course-page">
        {/* Facts as a description list: term + value pairs, read as "Docent: J. Peeters". */}
        <Card id="vak-info" className="course-page__third" title={t('course.info')}>
          <dl className="facts">
            <div>
              <dt>{t('courses.lecturer')}</dt>
              <dd>{course.lecturer}</dd>
            </div>
            <div>
              <dt>{t('course.group')}</dt>
              <dd className="nowrap">{course.group}</dd>
            </div>
            <div>
              <dt>{t('course.credits')}</dt>
              <dd>{course.credits} SP</dd>
            </div>
            <div>
              <dt>{t('courses.next')}</dt>
              <dd>
                {next && (
                  <time dateTime={next.startAt.toISOString()}>
                    {shortDate(next.startAt, lang)} {next.start} · {next.room}
                  </time>
                )}
              </dd>
            </div>
          </dl>
        </Card>

        <Card id="vak-momenten" className="course-page__third" title={t('courses.moments')}>
          <ul role="list" className="moments">
            {slotsOf(course.id).map((s) => (
              <li key={`${s.day}-${s.start}`} className="moment">
                <span className="moment__day">{weekdayName(s.day, lang, 'long')}</span>
                <span className="moment__time tabular">
                  {s.start}–{s.end}
                </span>
                <span className="moment__meta">
                  {t(`type.${s.type}`)} · {s.room}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card id="vak-evaluatie" className="course-page__third" title={t('courses.assessment')}>
          {/* The same split bar as in the open course card on the dashboard. */}
          <div className="split" aria-hidden="true">
            <span className="split__pe" style={{ flexGrow: pe }} />
            {exam > 0 && <span className="split__exam" style={{ flexGrow: exam }} />}
          </div>
          <p className="course__text">
            {t('courses.pe')} {pe}%{exam > 0 && ` · ${t('courses.exam')} ${exam}% ${t('courses.examPeriod')}`}
          </p>
          <div className="course__progress">
            <span id="vak-pe">{t('courses.pe')}</span>
            <span className="tabular">{course.progress}%</span>
            <progress className="progress" max="100" value={course.progress} aria-labelledby="vak-pe">
              {course.progress}%
            </progress>
          </div>
        </Card>

        {/* Checking off works exactly like on the dashboard (same hook, same rows). */}
        <Card
          id="vak-taken"
          className="course-page__half"
          title={t('course.tasks')}
          action={<p className="deadlines__count">{t('tasks.open', { count: open.length - leaving.length })}</p>}
        >
          {open.length > 0 ? (
            <ul role="list" className="task-list task-list--open">
              {open.map((task) => (
                <TaskRow key={task.id} task={task} checked={leaving.includes(task.id)} onToggle={toggle} />
              ))}
            </ul>
          ) : (
            <p className="empty">{t('courses.noTasks')}</p>
          )}
          {done.length > 0 && (
            <ul role="list" className="task-list task-list--done">
              {done.map((task) => (
                <TaskRow key={task.id} task={task} checked onToggle={toggle} />
              ))}
            </ul>
          )}
          <p className="visually-hidden" aria-live="polite">
            {announcement}
          </p>
        </Card>

        <Card id="vak-berichten" className="course-page__half" title={t('course.messages')}>
          {news.length > 0 ? (
            <ul role="list" className="message-list">
              {news.map((m) => (
                <MessageItem key={m.id} message={m} />
              ))}
            </ul>
          ) : (
            <p className="empty">{t('course.noMessages')}</p>
          )}
        </Card>
      </div>
    </>
  );
}
