import { useOutletContext } from 'react-router';
import { useI18n } from '../i18n.jsx';
import { NOW, SEMESTER, student } from '../data/mock.js';
import { greetingKey, longDate, semesterWeek } from '../lib/dates.js';
import Header from '../components/Header.jsx';
import Today from '../components/Today.jsx';
import Deadlines from '../components/Deadlines.jsx';
import Credits from '../components/Credits.jsx';
import Workload from '../components/Workload.jsx';
import Messages from '../components/Messages.jsx';
import Courses from '../components/Courses.jsx';

// "Overzicht": the dashboard. Each card answers one question in a glance and links to
// the page with all the details ("Volledig rooster", "Alles bekijken"...).
export default function DashboardPage() {
  const { t, lang } = useI18n();
  const { query, setQuery, tasks, setTasks, messages } = useOutletContext();

  return (
    <>
      <Header
        title={`${t(greetingKey())}, ${student.firstName}`}
        documentTitle={t('nav.overview')}
        subtitle={
          <>
            <time dateTime={NOW.toISOString().slice(0, 10)}>{longDate(NOW, lang)}</time>
            {' · '}
            {t('header.week', { week: semesterWeek(), total: SEMESTER.weeks })}
          </>
        }
        search
        query={query}
        onQueryChange={setQuery}
      />

      {/* The dashboard grid. The source order is the reading order, so the tab order
          matches what you see (Vandaag and Deadlines first: they need action today). */}
      <div className="dashboard">
        <Today />
        <Deadlines query={query} tasks={tasks} setTasks={setTasks} />
        <Credits />
        <Workload />
        <Messages messages={messages} />
        <Courses query={query} tasks={tasks} />
      </div>
    </>
  );
}
