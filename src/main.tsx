import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

import { ErrorBoundary } from "./components/ErrorBoundary";

if (import.meta.env.DEV) {
  import('./global-error-listener')
}

createRoot(document.getElementById("root")!).render(<ErrorBoundary><App /></ErrorBoundary>);
