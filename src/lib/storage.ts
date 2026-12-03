// localStorage tolerante a fallos (modo privado de Safari, cuotas, iframes con storage bloqueado)
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* almacenamiento no disponible: la demo sigue funcionando en memoria */
  }
}

export function clearExperience(): void {
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith('cp:') && k !== 'cp:age')
      .forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* noop */
  }
}
