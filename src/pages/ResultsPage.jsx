import { Link } from 'react-router';
import Header from '../components/Header.jsx';
import Card from '../components/Card.jsx';
import Credits from '../components/Credits.jsx';
import Workload from '../components/Workload.jsx';
import { YearTag } from '../components/Badges.jsx';
import { useI18n } from '../i18n.jsx';
import { courses, credits } from '../data/mock.js';
import '../components/Courses.css'; // the .progress bar
import './ResultsPage.css';

// "Resultaten": the credits ring and the workload heatmap from the dashboard,
// plus a table with the progress and assessment of every course.
export default function ResultsPage() {
  const { t } = useI18n();

  return (
    <>
      <Header
        title={t('nav.results')}
        subtitle={t('results.subtitle', { earned: credits.earned, total: credits.required })}
      />

      <div className="dashboard">
        <Credits className="results__credits" link={false} />
        <Workload className="results__workload" />

        <Card id="per-vak" className="results__table" title={t('results.perCourse')}>
          {/* A real <table>: the data has rows (courses) and columns (values), so screen
              readers can say "Security, Permanente evaluatie, 60%" while moving through it. */}
          <table className="table">
            <caption className="visually-hidden">{t('results.caption')}</caption>
            <thead>
              <tr>
                <th scope="col">{t('results.course')}</th>
                <th scope="col">{t('results.year')}</th>
                <th scope="col" className="table__number">
                  {t('results.credits')}
                </th>
                <th scope="col">{t('results.pe')}</th>
                <th scope="col">{t('results.assessment')}</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id}>
                  {/* scope="row": the course name is the header of its row. */}
                  <th scope="row">
                    <Link to={`/vakken/${c.id}`} viewTransition>
                      {c.name}
                    </Link>
                  </th>
                  {/* data-label: the column name, shown in front of the value on narrow
                      screens, where the table turns into cards (see ResultsPage.css). */}
                  <td data-label={t('results.year')}>
                    <YearTag year={c.year} />
                  </td>
                  <td data-label={t('results.credits')} className="table__number">
                    {c.credits}
                  </td>
                  <td data-label={t('results.pe')}>
                    <span className="table__progress">
                      <progress className="progress" max="100" value={c.progress} aria-hidden="true" />
                      <span className="tabular">{c.progress}%</span>
                    </span>
                  </td>
                  <td data-label={t('results.assessment')}>
                    PE {c.assessment.pe}%{c.assessment.exam > 0 && ` · ${t('courses.exam')} ${c.assessment.exam}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}
