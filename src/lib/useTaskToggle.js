import { useRef, useState } from 'react';
import { useI18n } from '../i18n.jsx';
import { NOW } from '../data/mock.js';
import { withViewTransition } from './viewTransition.js';

// How long the "checked" state is shown before the task moves to "Afgewerkt" (ms).
const MOVE_DELAY = 700;

// The checkbox of a task (found through the title it is labelled by).
export const checkboxOf = (id) => document.querySelector(`input[aria-labelledby="task-${id}-title"]`);

// Interaction 1, checking off a task. Used by the Deadlines card on the dashboard and by
// the Taken page, so the interaction behaves exactly the same in both places.
//
// scope: CSS selector of the element that holds the task lists (e.g. "#deadlines"), used to
// find where the keyboard focus goes when a task leaves the open list.
export function useTaskToggle(setTasks, scope) {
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

  // The checkbox to focus when a task leaves the open list: the next visible one,
  // or the previous one when it was the last. Rows hidden by a filter are skipped.
  function neighbourOf(id) {
    const visible = [...document.querySelectorAll(`${scope} .task-list--open .task__input`)].filter(
      (el) => el.getClientRects().length > 0,
    );
    const i = visible.indexOf(checkboxOf(id));
    return visible[i + 1] ?? visible[i - 1] ?? null;
  }

  function toggle(task, checked) {
    const title = pick(task.title);
    if (checked) {
      // Step 1: the checkbox, strikethrough and badge change right away (CSS animations).
      setLeaving((ids) => [...ids, task.id]);
      setAnnouncement(t('tasks.announceDone', { title }));
      // Step 2: after a short pause the row moves to "Afgewerkt", animated by a view transition.
      timers.current[task.id] = setTimeout(() => {
        // Keyboard focus: the checkbox the user is on is about to leave the list. Without this,
        // the focus would fall back to the top of the page; now it goes to the next task.
        const hadFocus = document.activeElement === checkboxOf(task.id);
        const next = hadFocus ? neighbourOf(task.id) : null;
        withViewTransition(() => {
          setStatus(task.id, 'submitted');
          setLeaving((ids) => ids.filter((id) => id !== task.id));
        }).then(() => {
          // No other open task left: go to "Afgewerkt" (dashboard) or to the moved task itself.
          if (hadFocus) (next ?? document.querySelector(`${scope} .done__summary`) ?? checkboxOf(task.id))?.focus();
        });
      }, MOVE_DELAY);
    } else if (leaving.includes(task.id)) {
      // Unchecked before it moved: cancel the move.
      clearTimeout(timers.current[task.id]);
      setLeaving((ids) => ids.filter((id) => id !== task.id));
      setAnnouncement(t('tasks.announceUndo', { title }));
    } else {
      // Unchecked inside "Afgewerkt": move it back to the open list, and keep the focus on it.
      withViewTransition(() => setStatus(task.id, 'todo')).then(() => checkboxOf(task.id)?.focus());
      setAnnouncement(t('tasks.announceUndo', { title }));
    }
  }

  return { leaving, announcement, toggle };
}
