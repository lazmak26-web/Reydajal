#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';

const SRC = 'https://cdn.jsdelivr.net/npm/@solana/web3.js@1.95.8/lib/index.iife.min.js';
const FILE = 'public/index.html';

const r = await fetch(SRC);
if (!r.ok) { console.error('fetch failed: ' + r.status); process.exit(1); }
const hash = 'sha384-' + crypto.createHash('sha384').update(Buffer.from(await r.arrayBuffer())).digest('base64');

let html = fs.readFileSync(FILE, 'utf8');
const cur = (html.match(/integrity="([^"]+)"/) || [])[1];

if (process.argv.includes('--check')) {
  if (cur === hash) { console.log('SRI matches'); process.exit(0); }
  console.error('SRI mismatch — run `npm run sri`');
  process.exit(1);
}

if (cur) html = html.replace(/integrity="[^"]+"/, 'integrity="' + hash + '"');
else html = html.replace(' crossorigin="anonymous"', ' integrity="' + hash + '" crossorigin="anonymous"');

fs.writeFileSync(FILE, html);
console.log('pinned ' + hash);