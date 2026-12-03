import { iconPaths } from './iconPaths.js';

// One inline SVG icon (design checklist: always SVG, one set, monotone, on its own grid).
// - aria-hidden: icons are decoration; the text next to them carries the meaning.
// - stroke="currentColor": the icon takes the text color of its parent, so tokens color it.
// - strokeWidth 1.75: same calm stroke as in the Figma components.
export default function Icon({ name, size = 'medium', className }) {
  return (
    <svg
      className={['icon', `icon--${size}`, className].filter(Boolean).join(' ')}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {iconPaths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
