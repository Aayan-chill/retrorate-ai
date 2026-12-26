// The public site runs in demo mode: no backend, no sign-in, no Gemini calls.
// Set VITE_DEMO_MODE=false (see client/.env.example) to use the real server.
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

export const API_ORIGIN: string =
  import.meta.env.VITE_API_ORIGIN ||
  (import.meta.env.DEV ? 'http://localhost:8080' : window.location.origin);

export const REPO_URL = 'https://github.com/Aayan-chill/retrorate-ai';
