// Vite is the build tool: it runs the dev server (npm run dev) and creates
// the optimised production files in dist/ (npm run build).
import { defineConfig } from 'vite';
// The React plugin lets Vite understand JSX and reload components instantly while editing.
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
