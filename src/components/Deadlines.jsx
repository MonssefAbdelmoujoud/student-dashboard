import Card, { CardLink } from './Card.jsx';
import Icon from './Icon.jsx';
import TaskRow from './TaskRow.jsx';
import { useI18n } from '../i18n.jsx';
import { courseById } from '../lib/schedule.js';
import { useTaskToggle } from '../lib/useTaskToggle.js';
import './Deadlines.css';

// "Deadlines": answers question 2, "Which deadline comes first?"
// The task list itself lives in the app shell, because the course cards and the Taken page use it too.
// Interaction 1 lives here: checking off a task (the logic is in useTaskToggle).
export default function Deadlines({ query, tasks, setTasks }) {
  const { t, pick } = useI18n();
  const { leaving, announcement, toggle } = useTaskToggle(setTasks, '#deadlines');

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
        <div className="card__actions">
          {/* aria-live: screen readers announce the new number when it changes. */}
          <p className="deadlines__count" aria-live="polite">
            {t('tasks.open', { count: openCount })}
          </p>
          <CardLink to="/taken" label={t('action.allTasks')} context={t('section.deadlines')} />
        </div>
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
