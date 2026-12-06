import { Link } from 'react-router';
import Icon from './Icon.jsx';
import './Card.css';

// Card shell used by every dashboard section (same as the "Card shell" component in Figma).
// <section> + aria-labelledby: each card is a named region, so screen reader users
// can jump between "Vandaag", "Deadlines"... with the landmarks/headings list.
export default function Card({ id, title, action, className = '', children }) {
  const headingId = `${id}-title`;
  return (
    <section id={id} className={`card ${className}`} aria-labelledby={headingId}>
      <header className="card__header">
        <h2 id={headingId} className="card__title">
          {title}
        </h2>
        {/* The action can be a link or a button (a node), so each card decides what it does. */}
        {action}
      </header>
      {children}
    </section>
  );
}

// The "Alles bekijken →" link in a card header: opens the page with all the details.
// context is added for screen readers only: in a list of all links on the page,
// "Alles bekijken" alone doesn't say WHAT you will see; "Alles bekijken: deadlines" does.
export function CardLink({ to, label, context }) {
  return (
    <Link className="button button--subtle card__link" to={to} viewTransition>
      {label}
      {context && <span className="visually-hidden">: {context}</span>}
      <Icon name="chevron-right" size="small" />
    </Link>
  );
}
