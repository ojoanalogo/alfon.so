import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { readStorageItem, writeStorageItem, STORAGE_KEYS } from '@/lib/storage';
import { DESKTOP_COLORS, resolveDesktopColorValue } from '../lib/desktopColors';
import { DESKTOP_PATTERNS, DEFAULT_DESKTOP_PATTERN_ID } from '../lib/desktopPatterns';
import { useTheme } from './ThemeContext';
import {
  iconLabelToneFromLuminance,
  resolveSurfaceLuminance,
  sampleWallpaperLuminance,
  type IconLabelTone,
} from '../lib/iconLabelTone';
import type { DesktopPatternOption, WallpaperOption } from '../types';

type WallpaperStatus = 'loading' | 'ready' | 'error';

interface WallpaperContextValue {
  wallpapers: WallpaperOption[];
  wallpaperId: string | null;
  patternId: string | null;
  backgroundColorId: string;
  activeWallpaper: WallpaperOption | null;
  activePattern: DesktopPatternOption | null;
  desktopBackgroundColor: string;
  status: WallpaperStatus;
  iconLabelTone: IconLabelTone;
  bootContentReady: boolean;
  setWallpaper: (id: string | null) => void;
  setPattern: (id: string | null) => void;
  setBackgroundColor: (id: string) => void;
}

const WallpaperContext = createContext<WallpaperContextValue | null>(null);

function persistWallpaperId(id: string | null) {
  writeStorageItem(STORAGE_KEYS.wallpaper, id ?? '');
}

function persistBackgroundColorId(id: string) {
  writeStorageItem(STORAGE_KEYS.desktopColor, id);
}

function persistPatternId(id: string | null) {
  writeStorageItem(STORAGE_KEYS.desktopPattern, id ?? '');
}

function resolveStoredPreferences(wallpapers: WallpaperOption[]) {
  const availableWallpaperIds = new Set(wallpapers.map((wallpaper) => wallpaper.id));
  const storedWallpaper = readStorageItem(STORAGE_KEYS.wallpaper);
  const nextWallpaperId =
    storedWallpaper && availableWallpaperIds.has(storedWallpaper) ? storedWallpaper : null;
  if (storedWallpaper && !nextWallpaperId) {
    persistWallpaperId(null);
  }

  const storedPattern = readStorageItem(STORAGE_KEYS.desktopPattern);
  let nextPatternId = DESKTOP_PATTERNS.some((pattern) => pattern.id === storedPattern)
    ? storedPattern
    : null;
  if (storedPattern && !nextPatternId) {
    persistPatternId(null);
  }

  if (nextWallpaperId) {
    nextPatternId = null;
    if (storedPattern) {
      persistPatternId(null);
    }
  } else if (!nextPatternId) {
    nextPatternId = DEFAULT_DESKTOP_PATTERN_ID;
    if (!storedPattern) {
      persistPatternId(DEFAULT_DESKTOP_PATTERN_ID);
    }
  }

  const storedColor = readStorageItem(STORAGE_KEYS.desktopColor);
  const nextColorId =
    storedColor && DESKTOP_COLORS.some((color) => color.id === storedColor)
      ? storedColor
      : 'default';
  if (storedColor && nextColorId === 'default' && storedColor !== 'default') {
    persistBackgroundColorId('default');
  }

  return {
    wallpaperId: nextWallpaperId,
    patternId: nextPatternId,
    backgroundColorId: nextColorId,
  };
}

export function WallpaperProvider({
  wallpapers,
  children,
}: {
  wallpapers: WallpaperOption[];
  children: ReactNode;
}) {
  const [initialPreferences] = useState(() => resolveStoredPreferences(wallpapers));
  const [wallpaperId, setWallpaperId] = useState<string | null>(initialPreferences.wallpaperId);
  const [patternId, setPatternId] = useState<string | null>(initialPreferences.patternId);
  const [backgroundColorId, setBackgroundColorId] = useState(initialPreferences.backgroundColorId);
  const [loadedWallpaper, setLoadedWallpaper] = useState<{
    id: string;
    status: 'ready' | 'error';
  } | null>(null);
  const [iconLabelTone, setIconLabelTone] = useState<IconLabelTone>('dark');
  const { theme } = useTheme();

  const activeWallpaper = wallpapers.find((wallpaper) => wallpaper.id === wallpaperId) ?? null;
  const activePattern = wallpaperId
    ? null
    : (DESKTOP_PATTERNS.find((pattern) => pattern.id === patternId) ?? null);
  const desktopBackgroundColor = resolveDesktopColorValue(backgroundColorId);

  let status: WallpaperStatus = 'ready';
  if (activeWallpaper) {
    status = loadedWallpaper?.id === activeWallpaper.id ? loadedWallpaper.status : 'loading';
  }

  useEffect(() => {
    if (!activeWallpaper) return;
    if (loadedWallpaper?.id === activeWallpaper.id) return;

    let cancelled = false;
    const wallpaperIdToLoad = activeWallpaper.id;
    const image = new Image();
    image.onload = () => {
      if (!cancelled) {
        setLoadedWallpaper({ id: wallpaperIdToLoad, status: 'ready' });
      }
    };
    image.onerror = () => {
      if (!cancelled) {
        setLoadedWallpaper({ id: wallpaperIdToLoad, status: 'error' });
      }
    };
    image.src = activeWallpaper.src;

    return () => {
      cancelled = true;
    };
  }, [activeWallpaper, loadedWallpaper?.id]);

  useEffect(() => {
    let cancelled = false;

    async function resolveIconLabelTone() {
      if (activeWallpaper && status === 'ready') {
        const luminance = await sampleWallpaperLuminance(activeWallpaper.src);
        if (!cancelled) {
          setIconLabelTone(iconLabelToneFromLuminance(luminance));
        }
        return;
      }

      const luminance = resolveSurfaceLuminance(desktopBackgroundColor);
      setIconLabelTone(iconLabelToneFromLuminance(luminance));
    }

    void resolveIconLabelTone();

    return () => {
      cancelled = true;
    };
  }, [activeWallpaper, desktopBackgroundColor, status, theme, activePattern]);

  const setWallpaper = useCallback(
    (id: string | null) => {
      if (id !== null && !wallpapers.some((wallpaper) => wallpaper.id === id)) return;
      setWallpaperId(id);
      persistWallpaperId(id);
      persistBackgroundColorId(backgroundColorId);
      if (id) {
        setPatternId(null);
        persistPatternId(null);
      }
      if (!id) {
        setLoadedWallpaper(null);
        setPatternId(DEFAULT_DESKTOP_PATTERN_ID);
        persistPatternId(DEFAULT_DESKTOP_PATTERN_ID);
      }
    },
    [wallpapers, backgroundColorId],
  );

  const setPattern = useCallback((id: string | null) => {
    const nextId = id ?? DEFAULT_DESKTOP_PATTERN_ID;
    if (!DESKTOP_PATTERNS.some((pattern) => pattern.id === nextId)) return;
    setPatternId(nextId);
    persistPatternId(nextId);
    setWallpaperId(null);
    persistWallpaperId(null);
    setLoadedWallpaper(null);
  }, []);

  const setBackgroundColor = useCallback((id: string) => {
    if (!DESKTOP_COLORS.some((color) => color.id === id)) return;
    setBackgroundColorId(id);
    persistBackgroundColorId(id);
    setWallpaperId(null);
    persistWallpaperId(null);
    setLoadedWallpaper(null);
  }, []);

  const bootContentReady = status !== 'loading';

  const value = useMemo(
    () => ({
      wallpapers,
      wallpaperId,
      patternId,
      backgroundColorId,
      activeWallpaper,
      activePattern,
      desktopBackgroundColor,
      status,
      iconLabelTone,
      bootContentReady,
      setWallpaper,
      setPattern,
      setBackgroundColor,
    }),
    [
      wallpapers,
      wallpaperId,
      patternId,
      backgroundColorId,
      activeWallpaper,
      activePattern,
      desktopBackgroundColor,
      status,
      iconLabelTone,
      bootContentReady,
      setWallpaper,
      setPattern,
      setBackgroundColor,
    ],
  );

  return <WallpaperContext.Provider value={value}>{children}</WallpaperContext.Provider>;
}

export function useWallpaper() {
  const context = useContext(WallpaperContext);
  if (!context) {
    throw new Error('useWallpaper must be used within WallpaperProvider');
  }
  return context;
}
