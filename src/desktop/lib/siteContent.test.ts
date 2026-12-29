import { describe, it, expect } from 'vitest';
import {
  SITE,
  terminalAboutCommandLines,
  terminalCatPhotosLines,
  terminalCatStartupLines,
} from './siteContent';

describe('terminalAboutCommandLines', () => {
  it('includes site name, work, hobby, and email', () => {
    const lines = terminalAboutCommandLines();
    expect(lines[0]).toContain('alfon.so');
    expect(lines.some((l) => l.includes('monopolio.com.mx'))).toBe(true);
    expect(lines.some((l) => l.includes('ojoanalogo.com'))).toBe(true);
    expect(lines.some((l) => l.includes('hola@alfon.so'))).toBe(true);
  });
});

describe('terminalCatPhotosLines', () => {
  it('points to the photography portfolio url', () => {
    expect(terminalCatPhotosLines()[0]).toContain(SITE.hobby.url);
  });
});

describe('terminalCatStartupLines', () => {
  it('mentions molecula.digital', () => {
    const lines = terminalCatStartupLines();
    expect(lines.some((l) => l.includes(SITE.startup.name))).toBe(true);
    expect(lines.some((l) => l.includes(SITE.startup.url))).toBe(true);
  });
});
