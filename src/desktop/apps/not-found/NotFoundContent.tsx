import { useState, useSyncExternalStore } from 'react';

const EXIT_CLASS =
  'flex min-h-11 flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-[color:var(--color-hairline)] px-2 text-primary hover:border-[color:var(--color-highlight-border)] hover:bg-[var(--color-highlight-bg)] focus-visible:outline-2 focus-visible:outline-[var(--color-focus)]';

const noopSubscribe = () => () => {};

/** Remembers the first path read: the desktop resets the URL once the visitor moves on. */
function createPathReader() {
  let path: string | undefined;
  return () => (path ??= window.location.pathname);
}

/** The desktop's paper icon as a broken file, on the same kind of pixel grid. */
function BrokenFile() {
  return (
    <svg viewBox="0 0 14 16" className="h-24 w-21" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#6d6b63" d="M0 0h10v1h1v1h1v1h1v1h1v12H0z" />
      <path fill="#ebebe8" d="M1 1h8v4h4v10H1z" />
      <path fill="#b4b4b0" d="M9 1h1v1h1v1h1v1H9z" />
      <path
        fill="#3f3e39"
        d="M3 6h1v1h1v1H4v1H3V8h1V7H3zM5 6h1v1H5zM5 8h1v1H5zM8 6h1v1h1v1H9v1H8V8h1V7H8zM10 6h1v1h-1zM10 8h1v1h-1zM5 11h4v1H5zM4 12h1v1H4zM9 12h1v1H9z"
      />
    </svg>
  );
}

interface NotFoundContentProps {
  /** Desktop apps offered as exits; omit on the static (mobile) view to link out. */
  apps?: { id: string; label: string; iconSrc: string }[];
  onOpenApp?: (id: string) => void;
}

export default function NotFoundContent({ apps, onOpenApp }: NotFoundContentProps) {
  // The page is prerendered once for every missing URL, so the path is only known in the browser.
  const [readPath] = useState(createPathReader);
  const path = useSyncExternalStore(noopSubscribe, readPath, () => null);

  return (
    <div className="flex flex-col items-center px-2 pt-5 pb-2 text-center font-mono text-xs">
      <BrokenFile />
      <h1 className="mt-6 text-base font-semibold text-primary">Esta página no existe</h1>
      <p className="mt-2 leading-relaxed text-secondary">
        No hay nada en{' '}
        {path === null ? (
          'esta dirección'
        ) : (
          <span className="rounded bg-[var(--color-highlight-bg)] box-decoration-clone px-1.5 py-px break-all text-primary">
            {path}
          </span>
        )}
      </p>

      <div className="mt-7 flex w-full gap-2.5">
        {apps ? (
          apps.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`${EXIT_CLASS} py-3`}
              onClick={() => onOpenApp?.(app.id)}
            >
              <img
                src={app.iconSrc}
                alt=""
                className="h-8 w-8 object-contain [image-rendering:pixelated]"
              />
              {app.label}
            </button>
          ))
        ) : (
          <>
            <a href="/" className={EXIT_CLASS}>
              Inicio
            </a>
            <a href="/blog" className={EXIT_CLASS}>
              Blog
            </a>
          </>
        )}
      </div>
    </div>
  );
}
