/* serve.js — Zero-dependency lightweight HTTP static server for SNBT 2027 HUD */
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = Number(process.env.PORT) || 4173;
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function getLanIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  // Same-origin proxy for local 9Router (supports HP via LAN Wi-Fi + zero CORS + no keep-alive hangup)
  if (urlPath.startsWith('/api/9router/')) {
    const rawQuery = (req.url || '').includes('?') ? '?' + (req.url || '').split('?').slice(1).join('?') : '';
    const targetPath = '/' + urlPath.slice('/api/9router/'.length) + rawQuery;
    const targetBase = process.env.NINEROUTER_URL || 'http://127.0.0.1:20128';
    const targetUrl = new URL(targetPath, targetBase);

    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key'
      });
      return res.end();
    }

    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const bodyBuf = Buffer.concat(chunks);
      const fwdHeaders = {
        'Content-Type': req.headers['content-type'] || 'application/json',
        'Content-Length': bodyBuf.length,
        'Connection': 'close'
      };
      if (req.headers['x-api-key']) fwdHeaders['x-api-key'] = req.headers['x-api-key'];
      if (req.headers['authorization']) fwdHeaders['authorization'] = req.headers['authorization'];

      const proxyReq = http.request(
        {
          hostname: targetUrl.hostname,
          port: targetUrl.port || 20128,
          path: targetUrl.pathname + targetUrl.search,
          method: req.method,
          headers: fwdHeaders,
          agent: false
        },
        (proxyRes) => {
          const outChunks = [];
          proxyRes.on('data', (c) => outChunks.push(c));
          proxyRes.on('end', () => {
            const outBuf = Buffer.concat(outChunks);
            res.writeHead(proxyRes.statusCode || 502, {
              'Content-Type': proxyRes.headers['content-type'] || 'application/json',
              'Content-Length': outBuf.length,
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-store'
            });
            res.end(outBuf);
          });
        }
      );

      proxyReq.on('error', (err) => {
        if (!res.headersSent) {
          res.writeHead(502, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
          res.end(JSON.stringify({ error: { message: '9Router tidak aktif di ' + targetBase + ': ' + err.message } }));
        }
      });

      if (bodyBuf.length > 0) proxyReq.write(bodyBuf);
      proxyReq.end();
    });
    return;
  }

  const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT, relPath);

  // Prevent directory traversal outside project root
  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLanIp();
  console.log('==================================================');
  console.log('  SNBT 2027 HUD // Server Aktif (Super Ringan)');
  console.log('==================================================');
  console.log(`  Laptop (ThinkPad X260): http://localhost:${PORT}`);
  if (lanIp) {
    console.log(`  HP (Realme C30 Wi-Fi) : http://${lanIp}:${PORT}`);
  }
  console.log('  Tekan Ctrl+C untuk menutup server.');
  console.log('==================================================');
});
