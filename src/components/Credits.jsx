import Card, { CardLink } from './Card.jsx';
import { useI18n } from '../i18n.jsx';
import { credits } from '../data/mock.js';
import './Credits.css';

// Ring geometry, in SVG units (the viewBox is 120 x 120).
const R = 52; // radius of the ring
const C = 2 * Math.PI * R; // circumference: the full length of the ring
const GAP = 2; // gap between two segments, so the colors never touch

// "Studiepunten": answers question 3, "Am I on track for my credits?"
// A custom SVG donut chart: each segment is a circle with a dashed stroke,
// where the dash is exactly as long as that segment's share of the ring.
// className: where the card sits in the page grid. link: show the link to the Resultaten page
// (on the dashboard yes, on the Resultaten page itself no).
export default function Credits({ className = 'area-credits', link = true }) {
  const { t, pick } = useI18n();
  const { earned, inProgress, required, note } = credits;
  const remaining = required - earned - inProgress;

  const series = [
    { key: 'earned', value: earned, label: t('credits.earned') },
    { key: 'progress', value: inProgress, label: t('credits.inProgress') },
    { key: 'remaining', value: remaining, label: t('credits.remaining') },
  ];

  // Where each segment starts on the ring (the sum of the segments before it).
  let offset = 0;
  const segments = series.map((s) => {
    const length = (s.value / required) * C;
    const seg = { ...s, start: offset, length: Math.max(length - GAP, 0) };
    offset += length;
    return seg;
  });

  return (
    <Card
      id="studiepunten"
      className={`${className} credits`}
      title={t('section.credits')}
      action={link && <CardLink to="/resultaten" label={t('action.allResults')} />}
    >
      <div className="credits__body">
        <figure className="ring">
          {/* role="img" + aria-label: screen readers read one clear sentence instead of 3 circles. */}
          <svg
            viewBox="0 0 120 120"
            className="ring__svg"
            role="img"
            aria-label={t('credits.label', { earned, total: required, inProgress, remaining })}
          >
            {segments.map((s) => (
              <circle
                key={s.key}
                className={`ring__segment ring__segment--${s.key}`}
                cx="60"
                cy="60"
                r={R}
                // CSS variables, so the stylesheet can animate the dash from 0 to its length.
                style={{ '--length': s.length, '--start': s.start, '--circumference': C }}
              />
            ))}
          </svg>
          {/* The number in the middle: HTML on top of the SVG, so it uses the text styles. */}
          <figcaption className="ring__label" aria-hidden="true">
            <span className="ring__value">{earned}</span>
            <span className="ring__total">{t('credits.of', { total: required })}</span>
          </figcaption>
        </figure>

        {/* The legend is also the visible text alternative: every value is written out. */}
        <ul role="list" className="legend">
          {series.map((s) => (
            <li key={s.key} className="legend__item">
              <span className={`legend__swatch legend__swatch--${s.key}`} aria-hidden="true" />
              <span className="legend__label">{s.label}</span>
              <data className="legend__value" value={s.value}>
                {s.value} SP
              </data>
            </li>
          ))}
        </ul>
      </div>
      <p className="credits__note">{pick(note)}</p>
    </Card>
  );
}
