// Abre o app no computador: npm run dev e depois http://localhost:8000
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join, normalize, extname} from 'node:path';
const raiz = fileURLToPath(new URL('./', import.meta.url)), tipo = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.png':'image/png', '.webmanifest':'application/manifest+json'};
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)), f = join(raiz, /[\\/]$/.test(p) ? p + 'index.html' : p);
  try { const d = await readFile(f); r.writeHead(200, {'content-type':tipo[extname(f)] || 'application/octet-stream', 'cache-control':'no-store'}).end(d); } catch { r.writeHead(404).end('não encontrado'); }
}).listen(8000, '127.0.0.1', () => console.log('http://localhost:8000'));
