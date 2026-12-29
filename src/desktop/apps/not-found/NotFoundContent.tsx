import { useState, useSyncExternalStore } from 'react';
import { Divider } from '@desktop/ui/parts';

const LINK_CLASS =
  'cursor-pointer text-primary underline hover:text-accent focus-visible:outline-2 focus-visible:outline-[var(--color-focus)]';

const noopSubscribe = () => () => {};

interface NotFoundContentProps {
  /** Opens the blog folder in the desktop; omit on the static (mobile) view to link out. */
  onOpenBlog?: () => void;
}

export default function NotFoundContent({ onOpenBlog }: NotFoundContentProps) {
  // The page is prerendered once for every missing URL, so these are only known in the browser.
  const path = useSyncExternalStore(
    noopSubscribe,
    () => window.location.pathname,
    () => null,
  );
  const [time] = useState(() => new Date().toISOString());

  return (
    <div className="space-y-3 font-mono text-xs">
      <div className="mb-6 flex items-center gap-4">
        <p className="text-4xl">🤔</p>
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-red-500 dark:text-red-400">404</h1>
          <p className="text-xs text-muted">Página no encontrada</p>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4">
        <div className="flex items-start gap-2">
          <span className="font-bold text-red-500 dark:text-red-400">ERROR:</span>
          <p className="leading-relaxed text-primary">
            El recurso solicitado no se encontró en este servidor. La página que estás intentando
            acceder no existe o ha sido movida.
          </p>
        </div>
      </div>

      <Divider />

      <div className="space-y-2">
        <div className="flex">
          <span className="w-24 shrink-0 text-muted">Status</span>
          <span className="font-bold text-red-500 dark:text-red-400">404 No encontrado</span>
        </div>
        <div className="flex">
          <span className="w-24 shrink-0 text-muted">Solicitud</span>
          <span className="break-all text-primary">{path ?? 'Cargando...'}</span>
        </div>
        <div className="flex">
          <span className="w-24 shrink-0 text-muted">Servidor</span>
          <span className="text-primary">terminus v1.0</span>
        </div>
        <div className="flex">
          <span className="w-24 shrink-0 text-muted">Fecha y hora</span>
          <span className="text-primary">{path === null ? 'Cargando...' : time}</span>
        </div>
      </div>

      <Divider />

      <div className="space-y-2">
        <p className="mb-2 text-xs text-muted">Acciones sugeridas:</p>
        <div className="space-y-1 pl-4">
          <p className="text-secondary">
            <span className="text-muted">01.</span> Revisa la URL por errores de ortografía
          </p>
          <p className="text-secondary">
            <span className="text-muted">02.</span> Regresa a la{' '}
            <a href="/" className={LINK_CLASS}>
              página principal
            </a>
          </p>
          <p className="text-secondary">
            <span className="text-muted">03.</span> Explora las{' '}
            {onOpenBlog ? (
              <button type="button" className={LINK_CLASS} onClick={onOpenBlog}>
                publicaciones del blog
              </button>
            ) : (
              <a href="/blog" className={LINK_CLASS}>
                publicaciones del blog
              </a>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
