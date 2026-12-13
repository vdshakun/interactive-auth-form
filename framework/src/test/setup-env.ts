/* =========================================================
   Починка хранилища для тестов.

   Node 22+ объявляет в globalThis собственные localStorage и
   sessionStorage. Без флага --localstorage-file они существуют,
   но равны undefined и сыплют предупреждениями.

   Vitest переносит глобалы jsdom на globalThis только для имён
   из своего внутреннего списка KEYS, а storage в него не входит:
   если имя уже занято, значение jsdom отбрасывается. В итоге
   тесты видят сломанное Node-овское хранилище вместо настоящего.

   Поэтому берём Storage напрямую у jsdom и привязываем сами —
   до того, как загрузятся стор и тестовые файлы.
   ========================================================= */

class MemoryStorage implements Storage {
  #data = new Map<string, string>();

  get length(): number {
    return this.#data.size;
  }

  clear(): void {
    this.#data.clear();
  }

  getItem(key: string): string | null {
    return this.#data.get(key) ?? null;
  }

  key(index: number): string | null {
    return [...this.#data.keys()][index] ?? null;
  }

  removeItem(key: string): void {
    this.#data.delete(key);
  }

  setItem(key: string, value: string): void {
    this.#data.set(key, value);
  }
}

type StorageName = 'localStorage' | 'sessionStorage';

function isStorage(value: unknown): value is Storage {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Storage).getItem === 'function' &&
    typeof (value as Storage).setItem === 'function'
  );
}

/** Настоящее хранилище jsdom: обращаемся к экземпляру окна напрямую. */
function jsdomStorage(name: StorageName): Storage | null {
  const dom = (globalThis as { jsdom?: { window: Window } }).jsdom;

  if (!dom) {
    return null;
  }

  try {
    const candidate = dom.window[name];

    return isStorage(candidate) ? candidate : null;
  } catch {
    // jsdom на opaque origin кидает SecurityError — тогда пойдёт запасной вариант
    return null;
  }
}

function bindStorage(name: StorageName): void {
  const target = globalThis as unknown as Record<string, unknown>;

  if (isStorage(target[name])) {
    return;
  }

  const source = jsdomStorage(name) ?? new MemoryStorage();

  Object.defineProperty(globalThis, name, {
    value: source,
    configurable: true,
    writable: true,
  });
}

if (typeof window === 'undefined') {
  throw new Error(
    'jsdom не загружен: в тестах нет window. ' +
      'Проверьте, что в vite.config.ts стоит test.environment = "jsdom".',
  );
}

bindStorage('localStorage');
bindStorage('sessionStorage');
