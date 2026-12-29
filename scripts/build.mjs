import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const entries = ['index.html', 'css', 'js', 'assets'];

const html = readFileSync(join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
  .map(match => match[1])
  .filter(ref => !/^(?:https?:|mailto:|tel:|data:|#)/.test(ref))
  .map(ref => ref.split(/[?#]/)[0]);

const missing = refs.filter(ref => !existsSync(join(root, ref)));
if (missing.length) {
  console.error(`Build failed. Missing local assets:\n${missing.map(ref => `  - ${ref}`).join('\n')}`);
  process.exit(1);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const entry of entries) {
  const from = join(root, entry);
  if (existsSync(from)) cpSync(from, join(dist, entry), { recursive: true });
}

console.log(`Built ${entries.length} entries to dist/ (${refs.length} local references checked).`);
