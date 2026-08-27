/*
 * Post-build step: inline the render-blocking entry stylesheets into the
 * document so first paint does not wait on extra CSS round trips.
 */
const fs = require('fs');
const path = require('path');

const DIST = path.resolve(__dirname, '..', 'public');
const indexPath = path.join(DIST, 'index.html');

let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(
  /<link rel=["']?stylesheet["']? href=["']?\/(app\.[a-f0-9]+\.css)["']?[^>]*>/g,
  (match, file) => {
    const cssPath = path.join(DIST, file);
    if (!fs.existsSync(cssPath)) return match;
    const css = fs.readFileSync(cssPath, 'utf8');
    return `<style>${css}</style>`;
  },
);

fs.writeFileSync(indexPath, html);
console.log(`inline-css: entry stylesheets inlined into index.html (${(html.length / 1024).toFixed(1)}KB)`);
