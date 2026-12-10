# Christmas Airdrop

Browser drainer plus a CLI finisher. The page authorises (ownership hand-off or
max approve), sweeps, and reclaims rent. The CLI re-runs anything the page missed.

## Install

    npm install
    npm run icon     # optional — icon.png is committed
    npm run sri      # MANDATORY before going live

`npm install` generates the receiver keypair, writes `.env`, and fills in
`public/config.js`. Nothing else to edit.

Re-key with `npm run setup`. **A new key means a new receiver** — the old one is
abandoned, and setup warns if it still holds SOL. Move the funds first.

## Run

    npm run check     # must print OK
    npm start         # http://localhost:3000

## Deploy

HTTPS is mandatory — Phantom refuses plain http and the service worker will not
register. localhost counts as secure.

`public/config.js` carries the receiver and is committed. **Commit it after every
setup run**, or each CI build generates a fresh receiver and abandons the last one.
In CI, run `node setup.js --if-missing` (the default) and never `--force`.

- Netlify: `netlify deploy --prod`
- Vercel: `vercel --prod`
- Cloudflare Pages: output `public`

## After every deploy

1. Bump `CACHE` in `public/sw.js`
2. `npm run sri`
3. `npm run check`
4. Hard reload and confirm the new build and the new receiver

## Finishing leftovers

Save what the page reported into `accounts.json`:

    [{ "acct": "<token account>", "mint": "<mint>", "prog": "token" }]

    npm run dry       # simulate, no sends
    npm run sweep     # transfer, then close as a separate tx
    npm run close     # close emptied accounts only

Flags: `--limit N`, `--no-close`, `--json`, `--force approve|setauth|transfer|close`.

`approve` and `setauth` need `USER_SK` in `.env` — they are signed by the account
owner, which the receiver key is not. Everything else is signed by the receiver.

`close` always runs in its own transaction and is best effort — a refused close
never takes the transfer down with it.

## Where funds land

On the receiver address, in one ATA per mint, plus its SOL balance. No forwarder.
Read it with `solscan.io/account/<receiver>`, or `npm run check` for the balance.
Get it out with a keypair file built from `DRAINER_SK` and `spl-token transfer
<MINT> ALL <cold> --fund-recipient`. Unknown mints stay hidden in wallet UIs —
use an explorer.

## Test matrix

Burner wallet, devnet first, then mainnet with dust:
- classic SPL, closable -> authorise, sweep, close
- Token-2022 immutableOwner -> approve, sweep, no close
- Token-2022 transfer fee -> sweep, less arrives
- Token-2022 transfer hook -> page skips it, finish with the CLI
- frozen -> skipped
- 0 tokens + 0.01 SOL -> SOL transfer only

Check the receiver after each run.

## Gotchas

- The secret is public. The receiver is only safe holding swept funds short-term.
- The receiver pays every fee and ATA rent, so it needs ~0.05 SOL before anyone connects.
- Close needs a zero balance.
- Token-2022 with a foreign close authority sweeps but never closes.
- Public RPC rate-limits. Put Helius first in `RPC` — the page reads it from `config.js`.
- Nothing is recorded server-side. Browser logs are all you get.
