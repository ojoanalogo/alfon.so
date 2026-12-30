/** Shaded frame around the desktop, above the taskbar, while the windows are moved aside, as on macOS. */
export default function DesktopRevealFrame({ shown }: { shown: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 bottom-[var(--taskbar-height)] z-[105] overflow-hidden"
      aria-hidden="true"
      data-desktop-reveal-frame={shown ? 'shown' : 'hidden'}
    >
      {/* The shadow paints everything outside this box, so scaling it moves the frame in and out. */}
      <div
        className={`absolute inset-x-3.5 inset-y-5 rounded-3xl shadow-[0_0_0_100px_rgb(0_0_0/0.14)] transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none dark:shadow-[0_0_0_100px_rgb(255_255_255/0.1)] ${shown ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0'}`}
      />
    </div>
  );
}
