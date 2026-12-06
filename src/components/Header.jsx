import { useEffect } from 'react';
import { Link } from 'react-router';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n.jsx';
import './Header.css';

// Page header, shared by every page: the page title (h1), a subtitle, the language
// select, and on some pages the search field and a "back" link.
// The search is a real form element (required by the assignment): the text is passed
// up to the app shell, which filters the tasks and courses with it.
// documentTitle: the name in the browser tab, when it differs from the h1
// (the dashboard's h1 is a greeting, its tab says "Overzicht").
export default function Header({ title, documentTitle = title, subtitle, back, search = false, query = '', onQueryChange }) {
  const { t, lang, setLang } = useI18n();

  // The browser tab shows the page name, so tabs and history entries are recognisable
  // (and a screen reader announces it when the page changes).
  useEffect(() => {
    document.title = `koers — ${documentTitle}`;
  }, [documentTitle]);

  return (
    <header className="page-header">
      <div className="page-header__intro">
        {back && (
          // A real link, so it also works with "open in new tab" and the browser history.
          <Link className="page-header__back" to={back.to} viewTransition>
            <Icon name="arrow-left" size="small" />
            {back.label}
          </Link>
        )}
        {/* The only h1 of the page; every section title is an h2 below it.
            tabIndex -1: after a page change the focus is moved here (see Shell.jsx), so
            keyboard and screen reader users start at the top of the new page. */}
        <h1 className="page-header__title" id="page-title" tabIndex={-1}>
          {title}
        </h1>
        {subtitle && <p className="page-header__date">{subtitle}</p>}
      </div>

      <div className="page-header__tools" data-search={search}>
        {search && (
          // role="search" makes this a search landmark; onSubmit is blocked because
          // the results update while typing (no page reload needed).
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
        )}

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
