import { useState, type ReactNode } from 'react';
import { WALLPAPER_ERAS } from '@/config/wallpapers';
import ThemeSegmentedControl from './ThemeSegmentedControl';
import { DESKTOP_COLORS } from '@desktop/lib/desktopColors';
import { DESKTOP_PATTERNS } from '@desktop/lib/desktopPatterns';
import { iconPackPreviewUrls } from '@desktop/lib/iconPacks';
import { useIconPack } from '@desktop/state/IconPackContext';
import { useWallpaper } from '@desktop/state/WallpaperContext';
import { useWindowTransparency } from '@desktop/state/WindowTransparencyContext';
import { MAX_WINDOW_TRANSPARENCY, MIN_WINDOW_TRANSPARENCY } from '@/lib/windowTransparency';
import { STATE_CLASS } from '@desktop/lib/stateClasses';
import type { DesktopPatternOption } from '@desktop/types';
import { SETTINGS_GROUP, SettingsRow } from './ui';

const SWATCH_INNER =
  'h-full w-full overflow-hidden rounded-[inherit] border border-[rgb(0_0_0/0.12)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)]';
const TILE_SELECTED =
  'border-[color:var(--color-highlight-border)] shadow-[0_0_0_1px_var(--color-highlight-border)]';
const TILE_IDLE = 'border-transparent hover:border-[color:var(--color-hairline-strong)]';

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-[0.375rem]" aria-labelledby={id}>
      <h4
        id={id}
        className="m-0 px-[0.125rem] text-[0.625rem] font-semibold tracking-[0.04em] text-muted uppercase"
      >
        {title}
      </h4>
      {children}
    </section>
  );
}

function ColorSwatch({
  colorId,
  value,
  label,
  selected,
  onSelect,
}: {
  colorId: string;
  value: string | 'default';
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={[
        'settings-color-swatch relative h-7 w-7 cursor-pointer rounded-full border-0 bg-transparent p-0',
        selected && STATE_CLASS.selected,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      onClick={onSelect}
    >
      {colorId === 'default' ? (
        <span className={`grid grid-cols-2 ${SWATCH_INNER}`} aria-hidden="true">
          <span className="bg-[var(--color-background-light)]" />
          <span className="bg-[var(--color-background-dark)]" />
        </span>
      ) : (
        <span
          className={`block ${SWATCH_INNER}`}
          style={{ backgroundColor: value }}
          aria-hidden="true"
        />
      )}
    </button>
  );
}

function PatternSwatch({
  pattern,
  fillColor,
  selected,
  onSelect,
}: {
  pattern: DesktopPatternOption;
  fillColor: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      className={[
        'block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[0.375rem] border-2 p-0',
        selected ? TILE_SELECTED : TILE_IDLE,
      ].join(' ')}
      aria-pressed={selected}
      aria-label={pattern.label}
      title={pattern.label}
      onClick={onSelect}
      style={{ backgroundColor: fillColor }}
    >
      <span
        className="block h-full w-full"
        aria-hidden="true"
        style={{
          backgroundImage: pattern.backgroundImage,
          backgroundSize: pattern.backgroundSize,
          opacity: pattern.opacity,
        }}
      />
    </button>
  );
}

/** Theme + desktop fill color + pattern + wallpaper picker — composed by the Settings app. */
export default function AppearanceSection() {
  const {
    wallpapers,
    wallpaperId,
    patternId,
    backgroundColorId,
    setWallpaper,
    setPattern,
    setBackgroundColor,
    desktopBackgroundColor,
  } = useWallpaper();
  const { level: windowTransparency, setLevel: setWindowTransparency } = useWindowTransparency();
  const { packId, packs, setPackId } = useIconPack();

  // Era chips, oldest first; only eras that have wallpapers. `null` = all.
  const eras = WALLPAPER_ERAS.filter((era) => wallpapers.some((w) => w.era === era));
  const [selectedEra, setSelectedEra] = useState<string | null>(
    () => wallpapers.find((w) => w.id === wallpaperId)?.era ?? eras[0] ?? null,
  );
  const visibleWallpapers = selectedEra
    ? wallpapers.filter((w) => w.era === selectedEra)
    : wallpapers;

  return (
    <div className="flex flex-col gap-4">
      <div className={SETTINGS_GROUP}>
        <SettingsRow
          label="Tema"
          hint="Sistema sigue el modo del SO; la bandeja del sistema también ofrece un selector"
        >
          <ThemeSegmentedControl />
        </SettingsRow>
        <SettingsRow
          label="Transparencia"
          hint="Cuánto se transparentan las ventanas. La enfocada se queda un poco más sólida"
        >
          <div className="flex shrink-0 items-center gap-2">
            <input
              type="range"
              min={MIN_WINDOW_TRANSPARENCY}
              max={MAX_WINDOW_TRANSPARENCY}
              step={1}
              value={windowTransparency}
              aria-label="Transparencia de ventanas"
              className="h-1 w-24 cursor-pointer accent-zinc-800 dark:accent-zinc-200"
              onChange={(event) => setWindowTransparency(Number(event.target.value))}
            />
            <span className="w-8 text-right text-[0.625rem] text-muted tabular-nums">
              {windowTransparency}%
            </span>
          </div>
        </SettingsRow>
      </div>

      <Section id="settings-icons-heading" title="Iconos">
        <div className={`${SETTINGS_GROUP} p-[0.375rem]`}>
          {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
          <ul
            className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(6.75rem,1fr))] gap-2 p-0"
            role="list"
          >
            {packs.map((pack) => {
              const selected = pack.id === packId;
              return (
                <li key={pack.id}>
                  <button
                    type="button"
                    className={[
                      'flex w-full cursor-pointer flex-col items-center gap-1 rounded-[0.375rem] border-2 px-1 py-2',
                      selected ? TILE_SELECTED : TILE_IDLE,
                    ].join(' ')}
                    aria-pressed={selected}
                    aria-label={pack.label}
                    title={pack.label}
                    onClick={() => setPackId(pack.id)}
                  >
                    <span className="flex h-7 items-center justify-center gap-1" aria-hidden="true">
                      {iconPackPreviewUrls(pack).map((src) => (
                        <img
                          key={src}
                          src={src}
                          alt=""
                          width={24}
                          height={24}
                          className="h-6 w-6 object-contain [image-rendering:pixelated]"
                        />
                      ))}
                    </span>
                    <span className="text-[0.5625rem] text-secondary">{pack.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      <Section id="settings-fill-color-heading" title="Color de relleno">
        <div className={SETTINGS_GROUP}>
          {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
          <ul className="m-0 flex list-none flex-wrap gap-[0.625rem] p-3" role="list">
            {DESKTOP_COLORS.map((color) => (
              <li key={color.id}>
                <ColorSwatch
                  colorId={color.id}
                  value={color.value}
                  label={color.label}
                  selected={wallpaperId === null && backgroundColorId === color.id}
                  onSelect={() => setBackgroundColor(color.id)}
                />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="settings-patterns-heading" title="Patrones">
        <div className={`${SETTINGS_GROUP} p-[0.375rem]`}>
          {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
          <ul
            className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(6.75rem,1fr))] gap-2 p-0"
            role="list"
          >
            {DESKTOP_PATTERNS.map((pattern) => {
              const selected = pattern.id === patternId;
              return (
                <li key={pattern.id}>
                  <PatternSwatch
                    pattern={pattern}
                    fillColor={desktopBackgroundColor}
                    selected={selected}
                    onSelect={() => setPattern(selected ? null : pattern.id)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      <Section id="settings-wallpapers-heading" title="Imágenes">
        {wallpapers.length === 0 ? (
          <p className="m-0 text-[0.6875rem] text-muted">
            No hay fondos en <code>assets/wallpapers</code>.
          </p>
        ) : (
          <div className={`${SETTINGS_GROUP} flex flex-col gap-2 p-[0.375rem]`}>
            {eras.length > 0 && (
              <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por época">
                {[null, ...eras].map((era) => {
                  const selected = era === selectedEra;
                  return (
                    <button
                      key={era ?? 'all'}
                      type="button"
                      className={[
                        'cursor-pointer rounded-full border px-2 py-[0.1875rem] text-[0.625rem]',
                        selected
                          ? 'border-[color:var(--color-highlight-border)] bg-[color:var(--color-highlight-border)] text-[color:var(--color-background)]'
                          : 'border-[color:var(--color-hairline-strong)] text-secondary hover:text-primary',
                      ].join(' ')}
                      aria-pressed={selected}
                      onClick={() => setSelectedEra(era)}
                    >
                      {era ?? 'Todas'}
                    </button>
                  );
                })}
              </div>
            )}
            {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
            <ul
              className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(6.75rem,1fr))] gap-2 p-0"
              role="list"
            >
              {visibleWallpapers.map((wallpaper) => {
                const selected = wallpaper.id === wallpaperId;
                return (
                  <li key={wallpaper.id}>
                    <button
                      type="button"
                      className={[
                        'block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[0.375rem] border-2 bg-[rgb(113_113_122/0.12)] p-0',
                        selected ? TILE_SELECTED : TILE_IDLE,
                      ].join(' ')}
                      aria-pressed={selected}
                      aria-label={wallpaper.label}
                      title={wallpaper.label}
                      onClick={() => setWallpaper(wallpaper.id)}
                    >
                      <img
                        src={wallpaper.thumbSrc}
                        alt=""
                        width={280}
                        height={158}
                        loading="lazy"
                        decoding="async"
                        className="block h-full w-full object-cover"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Section>
    </div>
  );
}
