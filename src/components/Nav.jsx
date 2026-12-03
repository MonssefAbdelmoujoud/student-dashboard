import Icon from './Icon.jsx';
import { useI18n } from '../i18n.jsx';
import { student } from '../data/mock.js';
import './Nav.css';

// The dashboard is a single page, so the nav links jump to its sections (in-page anchors).
// "Overzicht" is the current page: aria-current="page" tells screen readers which item is active,
// and the CSS styles the active item from that same attribute (one source of truth).
const sidebarItems = [
  { key: 'nav.overview', icon: 'home', href: '#top', current: true },
  { key: 'nav.schedule', icon: 'calendar-event', href: '#vandaag' },
  { key: 'nav.courses', icon: 'school', href: '#vakken' },
  { key: 'nav.tasks', icon: 'checklist', href: '#deadlines' },
  { key: 'nav.results', icon: 'chart-donut', href: '#studiepunten' },
  { key: 'nav.messages', icon: 'mail', href: '#berichten' },
];

// Mobile has room for 5 items only (design: tab bar with Profiel as the last one).
const tabItems = [
  { key: 'nav.overview', icon: 'home', href: '#top', current: true },
  { key: 'nav.schedule', icon: 'calendar-event', href: '#vandaag' },
  { key: 'nav.tasks', icon: 'checklist', href: '#deadlines' },
  { key: 'nav.messages', icon: 'mail', href: '#berichten' },
];

function Logo() {
  return (
    <a className="logo" href="#top">
      <span className="logo__mark">
        <Icon name="school" size="small" />
      </span>
      <span className="logo__name">koers</span>
    </a>
  );
}

function NavItem({ item, layout }) {
  const { t } = useI18n();
  return (
    <li>
      <a
        className={`nav-item nav-item--${layout}`}
        href={item.href}
        aria-current={item.current ? 'page' : undefined}
      >
        <Icon name={item.icon} />
        <span className="nav-item__label">{t(item.key)}</span>
      </a>
    </li>
  );
}

// Desktop: full sidebar. Tablet: the same element shrinks to an icon rail (CSS only).
// A <header>, not an <aside>: the sidebar is the site header (logo, navigation, profile)
// turned on its side. As a top-level <header> it becomes the "banner" landmark, so every
// part of the page sits in a landmark; an <aside> would wrongly call it side content.
// (On mobile the TopBar is the banner instead; only one of the two is shown at a time.)
export function Sidebar() {
  const { t } = useI18n();
  return (
    <header className="sidebar">
      <Logo />
      <nav aria-label={t('nav.label')}>
        <ul role="list" className="sidebar__list">
          {sidebarItems.map((item) => (
            <NavItem key={item.key} item={item} layout="sidebar" />
          ))}
        </ul>
      </nav>

      <div className="sidebar__footer">
        {/* popovertarget: a native HTML way to open the settings panel, no JavaScript needed. */}
        <button className="nav-item nav-item--sidebar" popoverTarget="settings" type="button">
          <Icon name="settings" />
          <span className="nav-item__label">{t('nav.settings')}</span>
        </button>

        <div className="profile">
          <span className="avatar avatar--m" aria-hidden="true">
            {student.initials}
          </span>
          <span className="profile__text">
            <span className="profile__name">
              {student.firstName} {student.lastName}
            </span>
            <span className="profile__meta">{student.groups.join(' · ')}</span>
          </span>
        </div>
      </div>
    </header>
  );
}

// Mobile only: logo + avatar on top.
export function TopBar() {
  return (
    <header className="topbar">
      <Logo />
      <span className="avatar avatar--s" aria-hidden="true">
        {student.initials}
      </span>
    </header>
  );
}

// Mobile only: the bottom tab bar replaces the sidebar.
export function TabBar() {
  const { t } = useI18n();
  return (
    <nav className="tabbar" aria-label={t('nav.label')}>
      <ul role="list" className="tabbar__list">
        {tabItems.map((item) => (
          <NavItem key={item.key} item={item} layout="tabbar" />
        ))}
        <li>
          {/* Same settings panel as the sidebar button: two buttons can open one popover. */}
          <button className="nav-item nav-item--tabbar" popoverTarget="settings" type="button">
            <Icon name="user" />
            <span className="nav-item__label">{t('nav.profile')}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
