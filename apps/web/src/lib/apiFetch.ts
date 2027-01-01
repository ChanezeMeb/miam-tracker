// Appels à notre API (/api/...) : JSON dans les deux sens, erreurs lisibles
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: options.method ?? 'GET',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  }).catch(() => {
    // Coupure réseau : fetch échoue sans réponse
    throw new ApiError('Connexion impossible. Vérifie ton réseau et réessaie.', 0);
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
      fields?: Record<string, string>;
    };
    throw new ApiError(
      body.error ?? 'Une erreur est survenue, réessaie.',
      response.status,
      body.fields,
    );
  }

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}
