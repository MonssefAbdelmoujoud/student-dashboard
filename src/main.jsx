// Entry point: the first JavaScript file the browser loads (see index.html).
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Onest is bundled with the site instead of loaded from Google Fonts:
// it works offline and visitors aren't sent to a third party.
import '@fontsource-variable/onest';
// Global CSS first: it declares the order of the cascade layers before any component CSS loads.
import './styles/index.css';
import App from './App.jsx';

// Render the app into <div id="root">. StrictMode only adds extra checks during development.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
