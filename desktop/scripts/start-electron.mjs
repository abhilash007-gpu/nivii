import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const cleanEnv = { ...process.env };
delete cleanEnv.ELECTRON_RUN_AS_NODE;

const electronExe = require('electron');
const child = spawn(electronExe, ['.'], {
  cwd: root,
  stdio: 'inherit',
  env: cleanEnv,
  shell: false,
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
