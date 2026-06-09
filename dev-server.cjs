const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');

const PROJECT_ROOT = __dirname;
const NEXT_BIN = path.join(PROJECT_ROOT, 'node_modules', 'next', 'dist', 'bin', 'next');
const START_PORT = Number(process.env.PORT || 3000);
const END_PORT = START_PORT + 10;
const URL_FILE = path.join(PROJECT_ROOT, '.dev-server-url');

function checkPort(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => resolve(false));
    server.listen(port, '127.0.0.1', () => {
      server.close(() => resolve(true));
    });
  });
}

async function pickPort() {
  for (let port = START_PORT; port <= END_PORT; port++) {
    if (await checkPort(port)) return port;
  }
  throw new Error(`No free port found between ${START_PORT} and ${END_PORT}`);
}

async function main() {
  const port = await pickPort();
  const url = `http://localhost:${port}`;
  const bundlerArgs = process.env.NEXT_DEV_BUNDLER === 'turbopack' ? [] : ['--webpack'];

  fs.writeFileSync(URL_FILE, `${url}\n`, 'utf8');
  console.log(`QMS dev server starting at ${url}`);

  const child = spawn(process.execPath, [NEXT_BIN, 'dev', ...bundlerArgs, '--port', String(port)], {
    cwd: PROJECT_ROOT,
    stdio: 'inherit',
    env: { ...process.env, PORT: String(port) },
  });

  child.on('exit', (code, signal) => {
    console.log(`QMS dev server exited with code=${code ?? 'null'} signal=${signal ?? 'null'}`);
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });

  const shutdown = (signal) => {
    if (!child.killed) child.kill(signal);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
