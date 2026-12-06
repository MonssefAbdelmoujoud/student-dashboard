import { useState } from 'react';
import { useOutletContext } from 'react-router';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';
import Icon from '../components/Icon.jsx';
import TaskRow from '../components/TaskRow.jsx';
import { useI18n } from '../i18n.jsx';
import { NOW, courses } from '../data/mock.js';
import { courseById } from '../lib/schedule.js';
import { semesterWeek } from '../lib/dates.js';
import { useTaskToggle } from '../lib/useTaskToggle.js';
import './TasksPage.css';

// Which group an open task belongs to, based on its deadline.
function groupOf(task) {
  const due = new Date(task.due);
  if (due < NOW) return 'late';
  const weeks = semesterWeek(due) - semesterWeek(NOW);
  return weeks === 0 ? 'thisWeek' : weeks === 1 ? 'nextWeek' : 'later';
}
const GROUPS = ['late', 'thisWeek', 'nextWeek', 'later'];

// "Taken": every task of the semester, grouped by when it is due.
// Checking off works exactly like in the Deadlines card (same hook, same rows).
export default function TasksPage() {
  const { t, pick } = useI18n();
  const { query, setQuery, tasks, setTasks } = useOutletContext();
  const { leaving, announcement, toggle } = useTaskToggle(setTasks, '#alle-taken');
  // Course filter: a native <select>, the chosen course id ('' = all courses).
  const [courseId, setCourseId] = useState('');

  // Search (from the header) + the course filter.
  const q = query.trim().toLowerCase();
  const matches = (task) =>
    (!courseId || task.courseId === courseId) &&
    (!q || pick(task.title).toLowerCase().includes(q) || courseById[task.courseId].name.toLowerCase().includes(q));

  const shown = tasks.filter(matches).sort((a, b) => new Date(a.due) - new Date(b.due));
  const open = shown.filter((task) => task.status !== 'submitted');
  const done = shown.filter((task) => task.status === 'submitted');
  const openTotal = tasks.filter((task) => task.status !== 'submitted').length - leaving.length;

  return (
    <>
      <Header
        title={t('nav.tasks')}
        subtitle={t('tasks.pageSubtitle', { open: openTotal, done: tasks.length - openTotal })}
        search
        query={query}
        onQueryChange={setQuery}
      />

      <div id="alle-taken" className="tasks-page">
        <div className="tasks-page__filter">
          <label htmlFor="task-course">{t('tasks.course')}</label>
          <div className="select">
            <select id="task-course" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
              <option value="">{t('tasks.allCourses')}</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Icon name="chevron-down" size="small" className="select__chevron" />
          </div>
          {/* aria-live: the number of open tasks is announced when it changes. */}
          <p className="deadlines__count" aria-live="polite">
            {t('tasks.open', { count: open.length - leaving.filter((id) => open.some((task) => task.id === id)).length })}
          </p>
        </div>

        {open.length === 0 && <p className="empty">{t('tasks.empty')}</p>}

        {/* One card per group that has tasks: "Deze week", "Volgende week", "Later". */}
        {GROUPS.map((group) => {
          const list = open.filter((task) => groupOf(task) === group);
          if (list.length === 0) return null;
          return (
            <Card key={group} id={`taken-${group}`} className="tasks-page__group" title={t(`tasks.group.${group}`)}>
              <ul role="list" className="task-list task-list--open">
                {list.map((task) => (
                  <TaskRow key={task.id} task={task} checked={leaving.includes(task.id)} onToggle={toggle} />
                ))}
              </ul>
            </Card>
          );
        })}

        {done.length > 0 && (
          <Card id="taken-done" className="tasks-page__group" title={t('tasks.done', { count: done.length })}>
            <ul role="list" className="task-list">
              {done.map((task) => (
                <TaskRow key={task.id} task={task} checked onToggle={toggle} />
              ))}
            </ul>
          </Card>
        )}

        <p className="visually-hidden" aria-live="polite">
          {announcement}
        </p>
      </div>
    </>
  );
}
