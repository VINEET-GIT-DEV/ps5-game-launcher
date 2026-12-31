import { useCallback, useState } from 'react';

export interface UserProgressState {
  favorites: string[];
  pinned: string[];
  recentIds: string[];
  launches: Record<string, number>;
  particlesEnabled: boolean;
}

const STORAGE_KEY = 'ps5_launcher_state_v1';

const DEFAULT_STATE: UserProgressState = {
  favorites: [],
  pinned: [],
  recentIds: [],
  launches: {},
  particlesEnabled: true,
};

function loadState(): UserProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      pinned: Array.isArray(parsed.pinned) ? parsed.pinned : [],
      recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : [],
      launches: parsed.launches && typeof parsed.launches === 'object' ? parsed.launches : {},
      particlesEnabled: typeof parsed.particlesEnabled === 'boolean' ? parsed.particlesEnabled : true,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveState(next: UserProgressState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing restrictions
  }
}

export function useUserProgress() {
  const [progress, setProgress] = useState<UserProgressState>(() => loadState());

  const update = useCallback((updater: (prev: UserProgressState) => UserProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const toggleFavorite = useCallback(
    (id: string) => {
      update((prev) => {
        const exists = prev.favorites.includes(id);
        return {
          ...prev,
          favorites: exists
            ? prev.favorites.filter((x) => x !== id)
            : [id, ...prev.favorites],
        };
      });
    },
    [update]
  );

  const togglePin = useCallback(
    (id: string) => {
      update((prev) => {
        const exists = prev.pinned.includes(id);
        return {
          ...prev,
          pinned: exists ? prev.pinned.filter((x) => x !== id) : [id, ...prev.pinned],
        };
      });
    },
    [update]
  );

  const recordLaunch = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        recentIds: [id, ...prev.recentIds.filter((x) => x !== id)].slice(0, 20),
        launches: {
          ...prev.launches,
          [id]: (prev.launches[id] ?? 0) + 1,
        },
      }));
    },
    [update]
  );

  const toggleParticles = useCallback(() => {
    update((prev) => ({ ...prev, particlesEnabled: !prev.particlesEnabled }));
  }, [update]);

  return {
    progress,
    toggleFavorite,
    togglePin,
    recordLaunch,
    toggleParticles,
  };
}
