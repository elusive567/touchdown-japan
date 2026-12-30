'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const indexPath = path.join(__dirname, 'index.html');
const imagesDir = path.join(__dirname, 'images');

const MIME_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="30" fill="#fff5f2" stroke="#c8372d" stroke-width="4"/>
  <circle cx="32" cy="26" r="13" fill="#dc2626"/>
  <path d="M8 48 L26 26 L32 32 L38 26 L56 48 Z" fill="#1e293b"/>
  <path d="M22.5 30.5 L26 26 L32 32 L38 26 L41.5 30.5 L36 29.5 L32 34 L28 29.5 Z" fill="#ffffff"/>
  <rect x="17" y="40.5" width="30" height="3.6" rx="1.2" fill="#c8372d"/>
  <rect x="20" y="45.5" width="24" height="2.4" fill="#c8372d"/>
  <rect x="23" y="43.5" width="3.2" height="12.5" fill="#c8372d"/>
  <rect x="37.8" y="43.5" width="3.2" height="12.5" fill="#c8372d"/>
</svg>`;

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('ok');
    return;
  }

  if (urlPath === '/favicon.ico' || urlPath === '/favicon.svg') {
    res.writeHead(200, {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=604800'
    });
    res.end(FAVICON_SVG);
    return;
  }

  if (urlPath.startsWith('/images/')) {
    const safeName = path.basename(decodeURIComponent(urlPath.slice('/images/'.length)));
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_TYPES[ext];
    if (!contentType || safeName.startsWith('.')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const filePath = path.join(imagesDir, safeName);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400'
      });
      res.end(data);
    });
    return;
  }

  if (urlPath === '/' || urlPath === '/index.html' || urlPath === '/touchdown_japan.html') {
    fs.readFile(indexPath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error');
        return;
      }
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(port, host, () => {
  console.log(`Touchdown Japan listening on http://localhost:${port}`);
});
