import { spawn } from 'node:child_process';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function waitForVite(url, retries = 40) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      const req = http.get(url, (res) => {
        res.resume();
        resolve();
      });
      req.on('error', () => {
        if (left <= 0) return reject(new Error('Vite dev server did not start in time'));
        setTimeout(() => attempt(left - 1), 250);
      });
    };
    attempt(retries);
  });
}

async function run() {
  const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
  const tscBin = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');

  const viteProc = spawn(process.execPath, [viteBin, '--host', '127.0.0.1', '--port', '5173'], {
    cwd: root,
    stdio: 'inherit',
    shell: false,
  });

  const tscProc = spawn(process.execPath, [tscBin, '-p', 'tsconfig.electron.json'], {
    cwd: root,
    stdio: 'inherit',
    shell: false,
  });
  await new Promise((res, rej) => tscProc.on('exit', (code) => (code === 0 ? res() : rej(new Error(`tsc exit ${code}`)))));

  await waitForVite('http://127.0.0.1:5173');

  const cleanEnv = { ...process.env, VITE_DEV_SERVER_URL: 'http://127.0.0.1:5173' };
  delete cleanEnv.ELECTRON_RUN_AS_NODE;

  const electronExe = require('electron');
  const electronProc = spawn(electronExe, ['.'], {
    cwd: root,
    stdio: 'inherit',
    env: cleanEnv,
    shell: false,
  });

  electronProc.on('exit', () => {
    viteProc.kill();
    process.exit(0);
  });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
