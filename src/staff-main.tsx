import { createRoot } from 'react-dom/client';
import StaffApp from './StaffApp.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary title="Staff Portal">
    <StaffApp />
  </ErrorBoundary>
);
