import { useEffect } from 'react';
import RouterPlacement from './components/RouterPlacement';

function trackEvent(event: string, props?: Record<string, unknown>): void {
  if (typeof window !== 'undefined' && window.aif?.track) {
    window.aif.track(event, props);
  }
}

export default function App() {
  useEffect(() => {
    trackEvent('page_view', { path: window.location.pathname });
  }, []);

  return (
    <main className="min-h-screen bg-white">
      <RouterPlacement />
    </main>
  );
}
