import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/700.css';
import { ErrorBoundary } from './features/ErrorBoundary';
import './index.css';

createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>);
