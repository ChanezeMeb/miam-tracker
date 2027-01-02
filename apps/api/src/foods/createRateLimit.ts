// Limite le nombre d'appels par minute, tous comptes confondus.
// En mémoire : suffisant tant que l'API tourne sur un seul serveur.
export function createRateLimit(maxPerMinute: number) {
  let calls: number[] = [];

  return function tryCall(): boolean {
    const now = Date.now();
    calls = calls.filter((time) => now - time < 60_000);
    if (calls.length >= maxPerMinute) return false;
    calls.push(now);
    return true;
  };
}
