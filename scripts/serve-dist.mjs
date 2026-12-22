// Serves the production build of the demo the way GitHub Pages serves it, for the end-to-end tests: the files of
// dist/demo/browser under /ngx-progress/, /ngx-progress redirected to /ngx-progress/, and a 404 for any other address.
//
//   node scripts/serve-dist.mjs <port>
//
// Run it after `npm run build` and `npm run build:demo`.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';

const ROOT = join(import.meta.dirname, '..', 'dist', 'demo', 'browser');
const BASE = '/ngx-progress/';
/** @type {Readonly<Record<string, string>>} */
const TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
};

const [port] = process.argv.slice(2);
if (port === undefined) {
  throw new Error('Usage: node scripts/serve-dist.mjs <port>');
}

/**
 * Finds the file that an address asks for.
 *
 * @param {string} pathname - The path of the address, under BASE.
 * @returns {Promise<string | undefined>} The file, or undefined when the path leaves the build or names no file.
 */
async function fileFor(pathname) {
  const requested = normalize(join(ROOT, decodeURIComponent(pathname.slice(BASE.length)) || 'index.html'));
  if (!requested.startsWith(ROOT + sep)) {
    return undefined;
  }
  const info = await stat(requested).catch(() => undefined);
  return info?.isFile() ? requested : undefined;
}

/**
 * Answers a request.
 *
 * @param {string} pathname - The path of its address.
 * @param {import('node:http').ServerResponse} response - The answer.
 */
async function answer(pathname, response) {
  if (pathname === BASE.slice(0, -1)) {
    response.writeHead(301, { location: BASE }).end();
    return;
  }
  const file = pathname.startsWith(BASE) ? await fileFor(pathname) : undefined;
  if (!file) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('404\n');
    return;
  }
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  answer(pathname, response).catch(() => response.writeHead(400).end());
}).listen(Number(port), '127.0.0.1');
