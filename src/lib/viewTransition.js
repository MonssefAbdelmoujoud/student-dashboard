import { flushSync } from 'react-dom';

// Runs a React state update inside a View Transition.
//
// How a view transition works: the browser takes a screenshot of the page, we change
// the DOM, the browser takes a second screenshot, and then animates between the two.
// Elements with the same `view-transition-name` before and after are animated from
// their old position and size to the new one (CSS decides how, in ::view-transition-*).
//
// Why JavaScript is needed here: same-page view transitions can only be started with
// document.startViewTransition(). flushSync makes React update the DOM right away,
// inside the callback, so the browser's second screenshot shows the new state.
export function withViewTransition(update) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Fallback: older browsers or "reduce motion" -> just update, without animation.
  if (!document.startViewTransition || reduceMotion) {
    update();
    return;
  }
  document.startViewTransition(() => flushSync(update));
}
