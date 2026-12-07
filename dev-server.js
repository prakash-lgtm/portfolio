const http = require('http');
const fs = require('fs');
const path = require('path');

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;
const ROOT = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

const BLOCKED_SEGMENTS = new Set(['.git', '.github', 'tests', 'node_modules']);
const BLOCKED_FILES = new Set([
  'package.json',
  'package-lock.json',
  'dev-server.js',
  'convert_frames_to_transparent.py',
  'test_cdp.py',
]);

function resolveSafePath(rootDir, urlPath) {
  let reqPath;
  try {
    reqPath = decodeURIComponent(String(urlPath || '/').split('?')[0]);
  } catch {
    return null;
  }
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  const cleaned = reqPath.replace(/^[/\\]+/, '');
  const resolved = path.resolve(rootDir, cleaned);
  const rel = path.relative(rootDir, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }

  const segments = rel.split(path.sep);
  if (segments.some((seg) => BLOCKED_SEGMENTS.has(seg) || seg.startsWith('.'))) {
    return null;
  }
  if (BLOCKED_FILES.has(rel.replace(/\\/g, '/'))) {
    return null;
  }
  return resolved;
}

function handleRequest(req, res, rootDir = ROOT) {
  const filePath = resolveSafePath(rootDir, req.url);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('File Not Found');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    const headers = {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Access-Control-Allow-Origin': '*',
    };

    if (ext === '.jpg' || ext === '.jpeg' || ext === '.webp') {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    } else {
      headers['Cache-Control'] = 'no-cache';
    }

    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });
}

function createServer(port) {
  const server = http.createServer((req, res) => handleRequest(req, res, ROOT));

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is currently busy, trying port ${port + 1}...`);
      createServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });

  server.listen(port, () => {
    console.log(`\n===========================================`);
    console.log(` Smooth Scroll Animation Server Running:`);
    console.log(` http://localhost:${port}`);
    console.log(`===========================================\n`);
  });

  return server;
}

if (require.main === module) {
  createServer(DEFAULT_PORT);
}

module.exports = { resolveSafePath, handleRequest, createServer };
