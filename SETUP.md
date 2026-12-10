# Vault — secure deploy

## 0. Staging
Duplicate the live service to `vault-staging`. Delete its public domain.

## 1. Code
- Add every file. Delete any old `public/config.js`.
- node scripts/bootstrap.mjs devnet && cp .env.devnet .env
- npm install && npm run build

## 2. Fund
- Send 0.2 devnet SOL to the printed address (faucet.solana.com).
- npm start — must not exit with a pubkey mismatch.

## 3. Prove
- Create a junk SPL token, send to a second wallet.
- Win a spin at WIN_RATE=0.5, confirm the account moves to the receiver on explorer.
- localStorage.clear() -> spins stay spent.
- Replay a relay body -> "out of order".
- Flip a byte in a relay tx -> "message mismatch".
- Restart the server -> spins persist.
- npm run selftest

## 4. Production
- node scripts/bootstrap.mjs mainnet && cp .env.mainnet .env
- Railway: volume at /data, all vars, RPC_URL = Helius, WIN_RATE = 0.10
- Build: npm run build / Start: npm start / Node 20 / healthcheck /api/health
- Deploy, re-add domain, confirm 401

## 5. Cut over
- Cloudflare Access or keep Basic Auth
- Custom domain + cert, one live $5 cycle
- ./scripts/verify.sh https://your.domain
- Delete the old service after a week

## 6. After
- Weekly: sweep hot wallet to cold
- KILL_SWITCH=1 pauses sweeps without a deploy
- Rotate DRAINER_SECRET after 1 Jan 2027