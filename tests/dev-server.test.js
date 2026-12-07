const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { resolveSafePath, handleRequest } = require('../dev-server');

const ROOT = path.resolve(__dirname, '..');

function rawHttpGet(port, rawPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { host: '127.0.0.1', port, path: rawPath, method: 'GET' },
      (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, body }));
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('resolveSafePath blocks traversal, dotfiles, and non-public server files', () => {
  assert.equal(resolveSafePath(ROOT, '/../../etc/passwd'), null);
  assert.equal(resolveSafePath(ROOT, '/%2e%2e/%2e%2e/secret'), null);
  assert.equal(resolveSafePath(ROOT, '/.git/HEAD'), null);
  assert.equal(resolveSafePath(ROOT, '/package.json'), null);
  assert.ok(resolveSafePath(ROOT, '/').endsWith('index.html'));
  assert.ok(resolveSafePath(ROOT, '/frames-transparent/ezgif-frame-001.webp?v=4'));
});

test('all 240 transparent WebP frames and index.html exist', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'index.html')), true);
  for (let i = 1; i <= 240; i++) {
    const frame = `ezgif-frame-${String(i).padStart(3, '0')}.webp`;
    assert.equal(
      fs.existsSync(path.join(ROOT, 'frames-transparent', frame)),
      true,
      `Missing frame ${frame}`
    );
  }
});

test('dev-server serves index.html and blocks traversal and sensitive files over HTTP', async () => {
  const server = http.createServer((req, res) => handleRequest(req, res, ROOT));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const homeRes = await rawHttpGet(port, '/');
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.body, /PRAKASH/);

    const traversalRes = await rawHttpGet(port, '/%2e%2e/%2e%2e/secret');
    assert.equal(traversalRes.status, 403);

    const gitRes = await rawHttpGet(port, '/.git/HEAD');
    assert.equal(gitRes.status, 403);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
