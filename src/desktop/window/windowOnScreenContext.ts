import { createContext } from 'react';

/** False while the surrounding window is closed, minimized or moved aside. */
export const WindowOnScreenContext = createContext(true);
