import { useEffect, useRef, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { useI18n } from './i18n.jsx';
import { Sidebar, TopBar, TabBar } from './components/Nav.jsx';
import Settings from './components/Settings.jsx';
import { tasks as initialTasks, messages as initialMessages } from './data/mock.js';

// The part of the site that stays the same on every page. Only <main> changes:
// <Outlet /> is where the router puts the current page.
export default function Shell() {
  const { t } = useI18n();
  // State that more than one page needs lives here and is passed down:
  // - the search text filters the dashboard, the courses and the tasks;
  // - the tasks are checked off on the dashboard and on the Taken page;
  // - the messages are marked as read when you open them.
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState(initialTasks);
  const [messages, setMessages] = useState(initialMessages);

  // Returns the same list when nothing changes, so React doesn't re-render for nothing.
  const markRead = (id) =>
    setMessages((list) =>
      list.some((m) => m.id === id && !m.read) ? list.map((m) => (m.id === id ? { ...m, read: true } : m)) : list,
    );

  const unread = messages.filter((m) => !m.read).length;
  useFocusOnPageChange();

  return (
    <div className="app">
      {/* First focusable element: lets keyboard users skip the navigation. */}
      <a className="skip-link" href="#main">
        {t('skip')}
      </a>

      <Sidebar unread={unread} />
      <TopBar />

      {/* tabIndex -1: the skip link can move focus to <main> without adding it to the tab order. */}
      <main id="main" className="main" tabIndex={-1}>
        <Outlet context={{ query, setQuery, tasks, setTasks, messages, markRead }} />
      </main>

      <TabBar unread={unread} />
      <Settings />
      {/* A new page starts at the top; "back" returns to where you were scrolled. */}
      <ScrollRestoration />
    </div>
  );
}

// Accessibility of page changes. On a normal website, a new page starts with the focus at
// the top and the screen reader reads the new title. A router only swaps the content, so
// without this the focus would stay on the nav link and nothing would be announced.
// Here the focus moves to the h1 of the new page: the screen reader reads it, and the next
// Tab goes into the new content.
function useFocusOnPageChange() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    const before = previous.current;
    previous.current = pathname;
    if (before === pathname) return; // first load: the browser handles that itself

    // Inside the inbox (/berichten -> /berichten/m2) the page stays the same; the
    // Berichten page moves the focus to the opened message itself.
    const section = (path) => path.split('/')[1];
    if (section(before) === 'berichten' && section(pathname) === 'berichten') return;

    document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [pathname]);
}
