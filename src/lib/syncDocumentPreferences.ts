import { STORAGE } from './storage';
import { DEFAULT_WINDOW_TRANSPARENCY, MAX_WINDOW_TRANSPARENCY } from './windowTransparency';

/**
 * Blocking head script: must stay inline (no module graph) to avoid a theme flash.
 * Keys are baked at build time from `STORAGE`.
 */
export const BOOT_INLINE_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(STORAGE.theme)});var p=t==="light"||t==="dark"?t:"system";document.documentElement.dataset.themePreference=p;if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}}catch{document.documentElement.dataset.themePreference="system";}try{var w=localStorage.getItem(${JSON.stringify(STORAGE.windowTransparency)});var n=w==="false"?0:w==null||w==="true"?${DEFAULT_WINDOW_TRANSPARENCY}:Number(w);if(isFinite(n)&&n!==${DEFAULT_WINDOW_TRANSPARENCY}){document.documentElement.style.setProperty("--window-transparency",String(Math.min(${MAX_WINDOW_TRANSPARENCY},Math.max(0,Math.round(n)))));}else{document.documentElement.style.removeProperty("--window-transparency");}}catch{}})();`;
