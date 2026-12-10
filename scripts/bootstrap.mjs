import { Keypair } from '@solana/web3.js';
import { writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

const network = process.argv[2] || 'devnet';
if (!['devnet', 'mainnet'].includes(network)) {
  console.error('usage: node scripts/bootstrap.mjs [devnet|mainnet]');
  process.exit(1);
}

const envPath = `.env.${network}`;
if (existsSync(envPath)) {
  console.error(`${envPath} already exists — delete it to regenerate`);
  process.exit(1);
}

const k = Keypair.generate();
const gate = randomBytes(9).toString('base64url');

writeFileSync(envPath, `PORT=3000
RPC_URL=${network === 'devnet'
  ? 'https://api.devnet.solana.com'
  : 'https://mainnet.helius-rpc.com/?api-key=REPLACE_ME'}
RECEIVER_PUBKEY=${k.publicKey.toBase58()}
DRAINER_SECRET=${JSON.stringify([...k.secretKey])}
CLAIM_USD=1
UNLOCK_USD=2
WIN_RATE=${network === 'devnet' ? '0.5' : '0.10'}
DB_PATH=./data/vault.db
SITE_USER=admin
SITE_PASS=${gate}
SKIP_MINTS=
KILL_SWITCH=0
`);

console.log(`wrote ${envPath}`);
console.log(`fund on ${network}: ${k.publicKey.toBase58()}`);
console.log(`gate password: ${gate}`);