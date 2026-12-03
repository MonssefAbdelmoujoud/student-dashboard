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
