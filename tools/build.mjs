#!/usr/bin/env node
/**
 * Build pro Vysílačku – spusť po KAŽDÉ úpravě index.html:
 *
 *   node tools/build.mjs
 *
 * 1) Zkompiluje Tailwind CSS (jen použité třídy) a vloží ho do <style id="tailwind">.
 *    Stránka tak nenačítá žádný cizí skript z CDN.
 * 2) Spočítá SHA-256 otisky všech vložených <script> a <style> bloků a zapíše je
 *    do Content-Security-Policy. Bez přepočtu by prohlížeč upravený skript nespustil.
 *
 * Potřebuje Node.js a internet (při prvním běhu stáhne tailwindcss přes npx).
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const TAILWIND_VERSION = '3.4.17';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'index.html');
let html = readFileSync(file, 'utf8');

// --- 1) Tailwind ---------------------------------------------------------
const TW_RE = /(\/\* tailwind:start \*\/)[\s\S]*?(\/\* tailwind:end \*\/)/;
if (!TW_RE.test(html)) throw new Error('Chybí značky /* tailwind:start */ … /* tailwind:end */');

const tmp = mkdtempSync(join(tmpdir(), 'vysilacka-'));
try {
  // Obsah pro skenování tříd = stránka bez již vloženého CSS
  writeFileSync(join(tmp, 'content.html'), html.replace(TW_RE, '$1$2'));
  writeFileSync(join(tmp, 'input.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
  execFileSync('npx', [`tailwindcss@${TAILWIND_VERSION}`,
    '-i', join(tmp, 'input.css'), '-o', join(tmp, 'out.css'),
    '--content', join(tmp, 'content.html'), '--minify'], { stdio: ['inherit', 'ignore', 'inherit'] });
  const css = readFileSync(join(tmp, 'out.css'), 'utf8').trim()
    .replace(/<\/style/gi, '<\\/style'); // pojistka
  html = html.replace(TW_RE, (_, a, b) => `${a}${css}${b}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// --- 2) CSP otisky -------------------------------------------------------
const sha = (s) => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
const hashesOf = (tag) => [...html.matchAll(new RegExp(`<${tag}(?![^>]*\\bsrc=)[^>]*>([\\s\\S]*?)</${tag}>`, 'gi'))]
  .map((m) => sha(m[1]));

const scriptHashes = hashesOf('script');
const styleHashes = hashesOf('style');
if (!scriptHashes.length) throw new Error('Nenalezen žádný <script>');

const csp = [
  "default-src 'none'",
  `script-src ${scriptHashes.join(' ')}`,
  `style-src ${styleHashes.join(' ')}`,
  'img-src data:',
  // Gemini API – jediné místo, kam smí fetch (a tedy API klíč)
  'connect-src https://generativelanguage.googleapis.com',
  // Záložní hlas (Google Translate TTS) + tichý WAV pro odemčení audia na mobilu
  'media-src https://translate.google.com data:',
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
].join('; ');

const CSP_RE = /(<meta http-equiv="Content-Security-Policy" content=")[^"]*(")/;
if (!CSP_RE.test(html)) throw new Error('Chybí <meta http-equiv="Content-Security-Policy">');
html = html.replace(CSP_RE, (_, a, b) => `${a}${csp}${b}`);

writeFileSync(file, html);
console.log(`OK – index.html sestaven (${scriptHashes.length} script, ${styleHashes.length} style otisků).`);
