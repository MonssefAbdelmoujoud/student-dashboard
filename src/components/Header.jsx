import Icon from './Icon.jsx';
import { useI18n } from '../i18n.jsx';
import { NOW, SEMESTER, student } from '../data/mock.js';
import { greetingKey, longDate, semesterWeek } from '../lib/dates.js';
import './Header.css';

// Page header: greeting, date, search and language.
// The search is a real form element (required by the assignment): the text is passed
// up to App, which filters the deadlines and courses with it.
export default function Header({ query, onQueryChange }) {
  const { t, lang, setLang } = useI18n();

  return (
    <header className="page-header">
      <div className="page-header__intro">
        {/* The only h1 of the page; every card title is an h2 below it. */}
        <h1 className="page-header__title">
          {t(greetingKey())}, {student.firstName}
        </h1>
        <p className="page-header__date">
          <time dateTime={NOW.toISOString().slice(0, 10)}>{longDate(NOW, lang)}</time>
          {' · '}
          {t('header.week', { week: semesterWeek(), total: SEMESTER.weeks })}
        </p>
      </div>

      <div className="page-header__tools">
        {/* role="search" makes this a search landmark; onSubmit is blocked because
            the results update while typing (no page reload needed). */}
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="search" className="visually-hidden">
            {t('search.label')}
          </label>
          <Icon name="search" size="small" className="search__icon" />
          <input
            id="search"
            className="search__input"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={t('search.placeholder')}
            autoComplete="off"
          />
        </form>

        {/* A native <select>: keyboard, screen reader and mobile picker work out of the box. */}
        <div className="lang">
          <label htmlFor="lang" className="visually-hidden">
            {t('lang.label')}
          </label>
          <Icon name="language" size="small" className="lang__icon" />
          <select id="lang" className="lang__select" value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="nl">Nederlands</option>
            <option value="en">English</option>
          </select>
          <Icon name="chevron-down" size="small" className="lang__chevron" />
        </div>
      </div>
    </header>
  );
}
