#!/usr/bin/env node
import fs from 'node:fs';
import crypto from 'node:crypto';

const SDK = 'node_modules/@solana/web3.js/lib/index.iife.min.js';
const FILE = 'public/index.html';
const LOCAL = /<script[^>]*src="\/solana\.iife\.js"[^>]*>/;
const CDN = /<script[^>]*src="https:\/\/cdn\.jsdelivr\.net\/npm\/@solana\/web3\.js@[^"]*"[^>]*>/;

let tag = null, hash = null;
const html = fs.readFileSync(FILE, 'utf8');

if (LOCAL.test(html)) {
  if (!fs.existsSync(SDK)) { console.error('missing ' + SDK + ' — run npm install'); process.exit(1); }
  hash = 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(SDK)).digest('base64');
  tag = LOCAL;
} else if (CDN.test(html)) {
  const src = (html.match(/src="([^"]*web3\.js@[^"]*)"/) || [])[1];
  const r = await fetch(src);
  if (!r.ok) { console.error('fetch failed: ' + r.status); process.exit(1); }
  hash = 'sha384-' + crypto.createHash('sha384').update(Buffer.from(await r.arrayBuffer())).digest('base64');
  tag = CDN;
} else {
  console.error('index.html has no SDK script tag (/solana.iife.js or jsDelivr)');
  process.exit(1);
}

if (process.argv.includes('--check')) {
  const cur = (html.match(/integrity="([^"]+)"/) || [])[1];
  if (cur === hash) { console.log('SRI matches'); process.exit(0); }
  console.error('SRI mismatch — run `npm run sri`');
  process.exit(1);
}

const next = html.replace(tag, (m) => {
  const clean = m.replace(/\s+integrity="[^"]*"/, '');
  return clean.replace(/>$/, ' integrity="' + hash + '" crossorigin="anonymous">');
});
fs.writeFileSync(FILE, next);
console.log('pinned ' + hash);
