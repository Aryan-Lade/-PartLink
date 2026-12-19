import { spawn } from 'child_process';
import path from 'path';

const root = process.cwd();
const node = process.execPath;

const server = spawn(
  node,
  [path.join(root, 'node_modules/tsx/dist/cli.mjs'), 'watch', 'server/src/index.ts'],
  { cwd: root, stdio: 'inherit', env: { ...process.env, DATABASE_URL: 'file:./dev.db' } },
);

const client = spawn(
  node,
  [path.join(root, 'node_modules/vite/bin/vite.js'), '--port', '5173'],
  { cwd: path.join(root, 'client'), stdio: 'inherit' },
);

function shutdown() {
  server.kill();
  client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
