import { useRef, useState } from 'react';
import Card from './Card.jsx';
import Icon from './Icon.jsx';
import { StatusBadge, YearTag } from './Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { NOW } from '../data/mock.js';
import { courseById } from '../lib/schedule.js';
import { daysBetween, relativeDays, shortDate } from '../lib/dates.js';
import { withViewTransition } from '../lib/viewTransition.js';
import './Deadlines.css';

// How long the "checked" state is shown before the task moves to "Afgewerkt" (ms).
const MOVE_DELAY = 700;

// "Deadlines": answers question 2, "Which deadline comes first?"
// The task list itself lives in App, because the course cards show the open tasks too.
// Interaction 1 lives here: checking off a task.
export default function Deadlines({ query, tasks, setTasks }) {
  const { t, pick } = useI18n();
  // Tasks that were just checked and are about to move (shown as checked meanwhile).
  const [leaving, setLeaving] = useState([]);
  // Text for the live region, so screen readers hear what happened.
  const [announcement, setAnnouncement] = useState('');
  const timers = useRef({});

  const setStatus = (id, status) =>
    setTasks((list) =>
      list.map((task) =>
        task.id === id ? { ...task, status, submittedAt: status === 'submitted' ? NOW.toISOString() : undefined } : task,
      ),
    );

  function toggle(task, checked) {
    const title = pick(task.title);
    if (checked) {
      // Step 1: the checkbox, strikethrough and badge change right away (CSS animations).
      setLeaving((ids) => [...ids, task.id]);
      setAnnouncement(t('tasks.announceDone', { title }));
      // Step 2: after a short pause the row moves to "Afgewerkt", animated by a view transition.
      timers.current[task.id] = setTimeout(() => {
        withViewTransition(() => {
          setStatus(task.id, 'submitted');
          setLeaving((ids) => ids.filter((id) => id !== task.id));
        });
      }, MOVE_DELAY);
    } else if (leaving.includes(task.id)) {
      // Unchecked before it moved: cancel the move.
      clearTimeout(timers.current[task.id]);
      setLeaving((ids) => ids.filter((id) => id !== task.id));
      setAnnouncement(t('tasks.announceUndo', { title }));
    } else {
      // Unchecked inside "Afgewerkt": move it back to the open list.
      withViewTransition(() => setStatus(task.id, 'todo'));
      setAnnouncement(t('tasks.announceUndo', { title }));
    }
  }

  // Search (from the header): match the task title or the course name.
  const q = query.trim().toLowerCase();
  const matches = (task) =>
    !q || pick(task.title).toLowerCase().includes(q) || courseById[task.courseId].name.toLowerCase().includes(q);

  const open = tasks
    .filter((task) => task.status !== 'submitted' && matches(task))
    .sort((a, b) => new Date(a.due) - new Date(b.due)); // the first deadline on top
  const done = tasks.filter((task) => task.status === 'submitted' && matches(task));
  const openCount = tasks.filter((task) => task.status !== 'submitted').length - leaving.length;

  return (
    <Card
      id="deadlines"
      className="area-deadlines deadlines"
      title={t('section.deadlines')}
      action={
        // aria-live: screen readers announce the new number when it changes.
        <p className="deadlines__count" aria-live="polite">
          {t('tasks.open', { count: openCount })}
        </p>
      }
    >
      {/* Year filter: real radio buttons, styled as chips. The filtering itself is done
          in CSS with :has() (see Deadlines.css), so no JavaScript is needed for it. */}
      <fieldset className="chips">
        <legend className="visually-hidden">{t('tasks.filter')}</legend>
        {[
          ['all', t('tasks.all')],
          ['1', t('year', { year: 1 })],
          ['2', t('year', { year: 2 })],
        ].map(([value, label]) => (
          <label key={value} className="chip">
            <input type="radio" name="year-filter" value={value} id={`year-${value}`} defaultChecked={value === 'all'} />
            <Icon name="check" size="small" className="chip__check" />
            {label}
          </label>
        ))}
      </fieldset>

      {open.length > 0 ? (
        <ul role="list" className="task-list task-list--open">
          {open.map((task) => (
            <TaskRow key={task.id} task={task} checked={leaving.includes(task.id)} onToggle={toggle} />
          ))}
        </ul>
      ) : (
        <p className="empty">{t('tasks.empty')}</p>
      )}
      {/* Shown by CSS when the year filter hides every open task. */}
      <p className="empty empty--filter">{t('tasks.emptyFilter')}</p>

      {/* "Afgewerkt": a native <details>, so opening and closing needs no JavaScript. */}
      {done.length > 0 && (
        <details className="done">
          <summary className="done__summary">
            <Icon name="chevron-down" size="small" className="done__chevron" />
            {t('tasks.done', { count: done.length })}
          </summary>
          <ul role="list" className="task-list">
            {done.map((task) => (
              <TaskRow key={task.id} task={task} checked onToggle={toggle} />
            ))}
          </ul>
        </details>
      )}

      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
    </Card>
  );
}

function TaskRow({ task, checked, onToggle }) {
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
      // A unique name per row: the view transition follows each row to its new place.
      style={{ viewTransitionName: `task-${task.id}` }}
    >
      {/* The whole text is the label, so clicking the title also checks the box (bigger target). */}
      <label className="task__main">
        <input
          type="checkbox"
          className="task__input"
          checked={isDone || checked}
          onChange={(e) => onToggle(task, e.target.checked)}
        />
        <span className="checkbox" aria-hidden="true">
          {/* The check mark is drawn as a line: see the stroke-dashoffset animation in CSS. */}
          <svg viewBox="0 0 24 24" className="checkbox__mark">
            <path d="M5 12l5 5l10 -10" pathLength="1" />
          </svg>
        </span>
        <span className="task__text">
          <span className="task__title">{pick(task.title)}</span>
          <span className="task__meta">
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
