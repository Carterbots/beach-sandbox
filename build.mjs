import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const source = name => readFile(new URL(name, root), 'utf8');
// Three.js is vendored so the build works anywhere; the built page embeds it
// and makes no network requests at runtime.
const library = await source('vendor/three.min.js');
let html = await source('src/page.html');
const styles = await source('src/style.css');
html = html.replace('<!-- STYLE -->', () => `<style>${styles}</style>`);
const scripts = [library, ...await Promise.all(['icons', 'models', 'ocean', 'audio', 'main'].map(name => source(`src/${name}.js`)))];
html = html.replace('<!-- SCRIPTS -->', () => scripts.map(code => `<script>${code.replace(/<\/script/gi, '<\\/script')}</script>`).join('\n'));
await writeFile(new URL('index.html', root), html);
console.log(`index.html · ${Buffer.byteLength(html).toLocaleString()} bytes`);
