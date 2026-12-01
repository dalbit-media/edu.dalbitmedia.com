import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('explorer scroll-to-top button is accessible, fixed at bottom-right and respects reduced motion', async () => {
  const [html, script, css] = await Promise.all([
    readFile(new URL('../public/university-explorer/index.html', import.meta.url), 'utf8'),
    readFile(new URL('../public/university-explorer/src/main.js', import.meta.url), 'utf8'),
    readFile(new URL('../public/university-explorer/src/style.css', import.meta.url), 'utf8'),
  ]);
  assert.match(html, /id="explorer-scroll-top" type="button" aria-label="맨 위로 이동" hidden/);
  assert.match(script, /window\.scrollY <= 300/);
  assert.match(script, /addEventListener\('scroll', updateScrollToTopVisibility, \{ passive: true \}\)/);
  assert.match(script, /window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches \? 'auto' : 'smooth'/);
  assert.match(css, /#explorer-scroll-top\s*\{[^}]*position:\s*fixed;[^}]*right:[^;]+;[^}]*bottom:[^;]+;/);
  assert.match(css, /#explorer-scroll-top:focus-visible/);
});
