const memoryFallback = new Map<string, unknown>();

export const Platform = {
  async loadData<T>(key: string, defaultValue: T): Promise<T> {
    try {
      if (window.pillowfort?.storage) {
        const res = await Promise.race([
          window.pillowfort.storage.get<T>(key, defaultValue),
          new Promise<T>((resolve) => setTimeout(() => resolve(defaultValue), 600)),
        ]);
        return res ?? defaultValue;
      }
      const raw = window.localStorage.getItem(`norules_${key}`);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    } catch {
      if (memoryFallback.has(key)) {
        return memoryFallback.get(key) as T;
      }
    }
    return defaultValue;
  },

  async saveData<T>(key: string, value: T): Promise<void> {
    memoryFallback.set(key, value);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(key, value);
        return;
      }
      window.localStorage.setItem(`norules_${key}`, JSON.stringify(value));
    } catch {
      // Safe fallback in sandboxed iframes
    }
  },

  setTouchControls(active: boolean): void {
    try {
      if (!window.pillowfort?.gamepad) return;
      if (!active) {
        window.pillowfort.gamepad.setControls(null);
        return;
      }
      window.pillowfort.gamepad.setControls({
        dpad: 'wasd',
        a: { label: 'ジャンプ', key: 'Space' },
        b: { label: 'ダッシュ', key: 'Shift' },
        x: { label: 'しゃがむ', key: 'S' },
      });
    } catch {
      // Ignore if gamepad SDK not loaded
    }
  },
};
