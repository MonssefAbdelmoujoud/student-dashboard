import { StatusBadge, YearTag } from './Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { NOW } from '../data/mock.js';
import { courseById } from '../lib/schedule.js';
import { daysBetween, relativeDays, shortDate } from '../lib/dates.js';
import './Deadlines.css';

// One task with its checkbox. Used in the Deadlines card and on the Taken page.
export default function TaskRow({ task, checked, onToggle }) {
  const { t, lang, pick } = useI18n();
  const course = courseById[task.courseId];
  const due = new Date(task.due);
  const days = daysBetween(NOW, due);
  const isDone = task.status === 'submitted';
  // A task that is checked but hasn't moved yet already shows "Ingediend".
  const status = isDone || checked ? 'submitted' : task.status;

  // "morgen, do 3 dec" close by; just the date further away; "ingediend ma 30 nov" when done.
  const when = isDone
    ? t('tasks.submittedOn', { date: shortDate(new Date(task.submittedAt ?? task.due), lang) })
    : Math.abs(days) <= 2
      ? `${relativeDays(due, lang)}, ${shortDate(due, lang)}`
      : shortDate(due, lang);

  return (
    <li
      className="task"
      data-year={course.year}
      // A unique name per row: the view transition follows each row to its new place
      // (also from the dashboard to the Taken page, where the same row exists).
      style={{ viewTransitionName: `task-${task.id}` }}
    >
      {/* The whole text is the label, so clicking the title also checks the box (bigger target).
          For screen readers the name is only the title (aria-labelledby) and the course + date
          are read after it as a description (aria-describedby), instead of one run-on sentence. */}
      <label className="task__main">
        <input
          type="checkbox"
          className="task__input"
          checked={isDone || checked}
          onChange={(e) => onToggle(task, e.target.checked)}
          aria-labelledby={`task-${task.id}-title`}
          aria-describedby={`task-${task.id}-meta`}
        />
        <span className="checkbox" aria-hidden="true">
          {/* The check mark is drawn as a line: see the stroke-dashoffset animation in CSS. */}
          <svg viewBox="0 0 24 24" className="checkbox__mark">
            <path d="M5 12l5 5l10 -10" pathLength="1" />
          </svg>
        </span>
        <span className="task__text">
          <span className="task__title" id={`task-${task.id}-title`}>
            {pick(task.title)}
          </span>
          <span className="task__meta" id={`task-${task.id}-meta`}>
            {course.name} · <time dateTime={due.toISOString()}>{when}</time>
          </span>
        </span>
      </label>
      <span className="task__tags">
        <YearTag year={course.year} />
        <StatusBadge status={status} />
      </span>
    </li>
  );
}
