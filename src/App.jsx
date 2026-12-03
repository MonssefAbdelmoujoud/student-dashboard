import { useState } from 'react';
import { I18nProvider, useI18n } from './i18n.jsx';
import { Sidebar, TopBar, TabBar } from './components/Nav.jsx';
import Header from './components/Header.jsx';
import Settings from './components/Settings.jsx';
import Today from './components/Today.jsx';
import Deadlines from './components/Deadlines.jsx';
import Credits from './components/Credits.jsx';
import Workload from './components/Workload.jsx';
import Messages from './components/Messages.jsx';
import Courses from './components/Courses.jsx';
import { tasks as initialTasks } from './data/mock.js';
import './App.css';

function Dashboard() {
  const { t } = useI18n();
  // State that more than one section needs lives here and is passed down:
  // - the search text filters the deadlines and the courses;
  // - the tasks are checked off in Deadlines and listed in the open course card.
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState(initialTasks);

  return (
    <div className="app" id="top">
      {/* First focusable element: lets keyboard users skip the navigation. */}
      <a className="skip-link" href="#main">
        {t('skip')}
      </a>

      <Sidebar />
      <TopBar />

      {/* tabIndex -1: the skip link can move focus to <main> without adding it to the tab order. */}
      <main id="main" className="main" tabIndex={-1}>
        <Header query={query} onQueryChange={setQuery} />

        {/* The dashboard grid. The source order is the reading order, so the tab order
            matches what you see (Vandaag and Deadlines first: they need action today). */}
        <div className="dashboard">
          <Today />
          <Deadlines query={query} tasks={tasks} setTasks={setTasks} />
          <Credits />
          <Workload />
          <Messages />
          <Courses query={query} tasks={tasks} />
        </div>
      </main>

      <TabBar />
      <Settings />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <Dashboard />
    </I18nProvider>
  );
}
