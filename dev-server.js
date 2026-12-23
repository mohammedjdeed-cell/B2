// Local stand-in for Vercel: static files plus the api/ functions. Usage: npm start
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg' };
const API = ['partner', 'feedback', 'status'];

export function createServer() {
  return http.createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (data) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); };
    if (path.startsWith('/api/')) {
      const name = path.slice(5);
      if (!API.includes(name)) return res.status(404).json({ fehler: 'Nicht gefunden.' });
      let raw = '';
      for await (const chunk of req) raw += chunk;
      try { req.body = raw ? JSON.parse(raw) : undefined; } catch { return res.status(400).json({ fehler: 'Ungültiges JSON.' }); }
      const { default: handler } = await import(`./api/${name}.js`);
      return handler(req, res);
    }
    const file = normalize(join(ROOT, path.endsWith('/') ? `${path}index.html` : path));
    try {
      if (!file.startsWith(ROOT) || /\/\.|node_modules/.test(file.slice(ROOT.length - 1))) throw new Error('blocked');
      const body = await readFile(file);
      res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
      if (path.startsWith('/stimme/')) res.setHeader('Document-Isolation-Policy', 'isolate-and-require-corp'); // as in vercel.json
      res.end(body);
    } catch { res.status(404).end('Not found'); }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, () => console.log(`http://localhost:${port}`));
}
