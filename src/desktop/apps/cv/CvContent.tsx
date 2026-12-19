import AppSidebar from '@desktop/ui/AppSidebar';

export default function CvContent() {
  return (
    <div className="app-with-sidebar flex min-h-full">
      <AppSidebar src="/covers/cv.jpg" alt="Hoja doblada junto a unas hojas" />
      <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
        <h1 className="text-base font-semibold text-primary">mi_cv_final_FINAL_v7.doc</h1>
        <p className="max-w-xs text-xs leading-relaxed text-muted">
          pronto — estamos armando el CV. vuelve en un rato o escríbeme en contacto.
        </p>
        <span className="rounded-full bg-amber-500/15 px-3 py-1 text-[0.625rem] text-amber-700 dark:text-amber-300">
          soon
        </span>
      </div>
    </div>
  );
}
