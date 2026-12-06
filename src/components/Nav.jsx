import { Link, NavLink } from 'react-router';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n.jsx';
import { student } from '../data/mock.js';
import './Nav.css';

// Every nav item opens its own page (a route, see App.jsx).
// NavLink adds aria-current="page" to the link of the page you are on: screen readers say
// "current page", and the CSS styles the active item from that same attribute (one source
// of truth). end: "Overzicht" (/) is only active on / itself, not on every page below it.
const sidebarItems = [
  { key: 'nav.overview', icon: 'home', to: '/', end: true },
  { key: 'nav.schedule', icon: 'calendar-event', to: '/rooster' },
  { key: 'nav.courses', icon: 'school', to: '/vakken' },
  { key: 'nav.tasks', icon: 'checklist', to: '/taken' },
  { key: 'nav.results', icon: 'chart-donut', to: '/resultaten' },
  { key: 'nav.messages', icon: 'mail', to: '/berichten', badge: 'unread' },
];

// Mobile has room for 5 items only (design: tab bar with Profiel as the last one).
// Vakken and Resultaten are reached from the links on the dashboard cards.
const tabItems = [
  { key: 'nav.overview', icon: 'home', to: '/', end: true },
  { key: 'nav.schedule', icon: 'calendar-event', to: '/rooster' },
  { key: 'nav.tasks', icon: 'checklist', to: '/taken' },
  { key: 'nav.messages', icon: 'mail', to: '/berichten', badge: 'unread' },
];

function Logo() {
  return (
    <Link className="logo" to="/" viewTransition>
      <span className="logo__mark">
        <Icon name="school" size="small" />
      </span>
      <span className="logo__name">koers</span>
    </Link>
  );
}

// viewTransition: the page change is animated with a view transition (cross-fade, and
// elements with the same view-transition-name on both pages move to their new place).
function NavItem({ item, layout, unread }) {
  const { t } = useI18n();
  const count = item.badge === 'unread' ? unread : 0;
  return (
    <li>
      <NavLink className={`nav-item nav-item--${layout}`} to={item.to} end={item.end} viewTransition>
        <Icon name={item.icon} />
        <span className="nav-item__label">{t(item.key)}</span>
        {/* Unread count: the number is visible, "ongelezen" is added for screen readers,
            so the link reads "Berichten, 2 ongelezen" instead of "Berichten 2". */}
        {count > 0 && (
          <span className="nav-item__count">
            {count}
            <span className="visually-hidden"> {t('messages.unread').toLowerCase()}</span>
          </span>
        )}
      </NavLink>
    </li>
  );
}

// Desktop: full sidebar. Tablet: the same element shrinks to an icon rail (CSS only).
// A <header>, not an <aside>: the sidebar is the site header (logo, navigation, profile)
// turned on its side. As a top-level <header> it becomes the "banner" landmark, so every
// part of the page sits in a landmark; an <aside> would wrongly call it side content.
// (On mobile the TopBar is the banner instead; only one of the two is shown at a time.)
export function Sidebar({ unread }) {
  const { t } = useI18n();
  return (
    <header className="sidebar">
      <Logo />
      <nav aria-label={t('nav.label')}>
        <ul role="list" className="sidebar__list">
          {sidebarItems.map((item) => (
            <NavItem key={item.key} item={item} layout="sidebar" unread={unread} />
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
export function TabBar({ unread }) {
  const { t } = useI18n();
  return (
    <nav className="tabbar" aria-label={t('nav.label')}>
      <ul role="list" className="tabbar__list">
        {tabItems.map((item) => (
          <NavItem key={item.key} item={item} layout="tabbar" unread={unread} />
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
