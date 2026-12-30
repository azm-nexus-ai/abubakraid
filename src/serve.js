// Static preview, including byte range requests for seeking in MP4 files.
import http from 'node:http';
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const mime = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};
const root = resolve('dist');
const rules = JSON.parse(readFileSync('vercel.json', 'utf8')).headers[0];
const security = Object.fromEntries(rules.headers.map(({ key, value }) => [key, value]));
export const server = http.createServer((req, res) => {
  let path;
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    return res.writeHead(400).end();
  }
  if (path === '/api/engagement/' && req.method === 'GET')
    return res
      .writeHead(200, { ...security, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
      .end(JSON.stringify({ ok: true, newsletter: false, withdrawal: false, analytics: false }));
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
  let file = resolve(root, '.' + path);
  if (!file.startsWith(root + sep) && file !== root) return res.writeHead(403).end();
  if (file.includes('\0')) return res.writeHead(400).end();
  if (statSync(file, { throwIfNoEntry: false })?.isDirectory()) file += '/index.html';
  let code = file === root + '/404.html' ? 404 : 200;
  if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
    file = root + '/404.html';
    code = 404;
  }
  const { size } = statSync(file);
  const headers = {
    'Content-Type': mime[extname(file)] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    ...security,
  };
  const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
  let start = 0,
    end = size - 1;
  if (range) {
    start = Number(range[1]);
    if (range[2]) end = Math.min(end, Number(range[2]));
    if (start > end) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    code = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = end - start + 1;
  res.writeHead(code, headers);
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file, { start, end });
  res.on('close', () => stream.destroy());
  stream.pipe(res);
});
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  server.listen(Number(process.env.PORT || 3000), '127.0.0.1');
