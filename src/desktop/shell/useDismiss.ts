import { useEffect, type RefObject } from 'react';

/** Pointerdowns that closed an overlay, so the desktop can ignore those clicks. */
export const dismissingEvents = new WeakSet<Event>();

/** Calls `onClose` on Escape or a pointerdown outside every ref, while enabled. */
export function useDismiss(
  onClose: () => void,
  enabled: boolean,
  ...refs: RefObject<HTMLElement | null>[]
) {
  useEffect(() => {
    if (!enabled) return;
    function handlePointerDown(event: PointerEvent) {
      if (refs.some((ref) => ref.current?.contains(event.target as Node))) return;
      dismissingEvents.add(event);
      onClose();
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    }
    window.addEventListener('pointerdown', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [onClose, enabled, ...refs]);
}
