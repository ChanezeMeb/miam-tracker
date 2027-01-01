import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

type ApiStatus = 'loading' | 'ok' | 'error';

const statusLabels: Record<ApiStatus, string> = {
  loading: "Connexion à l'API...",
  ok: 'API en ligne',
  error: 'API injoignable (est-elle démarrée ? npm run dev:api)',
};

export function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/health', { signal: controller.signal })
      .then((response) => setApiStatus(response.ok ? 'ok' : 'error'))
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus('error');
        }
      });

    // Si le composant disparaît avant la réponse, on annule la requête
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setApiStatus('loading');
    setAttempt((count) => count + 1);
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-3xl font-semibold">miam-tracker</h1>
      <p className="text-muted-foreground">{statusLabels[apiStatus]}</p>
      {apiStatus === 'error' && (
        <Button variant="outline" onClick={retry}>
          Réessayer
        </Button>
      )}
    </main>
  );
}
