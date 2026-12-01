import { createReadStream, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { pipeline } from 'node:stream';
import { constants as zlibConstants, createGzip } from 'node:zlib';
import { getRoute } from '../src/navigation.js';
import { createPublicDocument, getPageSeo, renderRobots, renderSitemap } from '../src/seo.js';
import { readRoute as readExplorerRoute } from '../public/university-explorer/src/navigation.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function requireValue(condition, message, status = 400) {
  if (!condition) throw new HttpError(status, message);
}

export function sendJson(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow',
  });
  response.end(JSON.stringify(data));
}

function getExplorerSitemapPaths(sitemap) {
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, location]) => new URL(location).pathname)
    .filter((path) => path.startsWith('/university-explorer/'));
}

export async function readJson(request) {
  requireValue(request.headers['content-type']?.split(';')[0] === 'application/json', 'JSON 요청이 필요합니다.', 415);
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    requireValue(size <= 32768, '입력 내용이 너무 큽니다.', 413);
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    requireValue(data && typeof data === 'object' && !Array.isArray(data), '올바른 요청 형식이 필요합니다.');
    return data;
  } catch (error) {
    if (error instanceof SyntaxError) throw new HttpError(400, '올바른 JSON 요청이 필요합니다.');
    throw error;
  }
}

const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp',
};

export function servePublicPage(request, response, url, { staticRoot, publicOrigin }) {
  const path = url.pathname;
  const method = request.method;
  requireValue(method === 'GET' || method === 'HEAD', '지원하지 않는 요청입니다.', 405);
  if (path === '/robots.txt' || path === '/sitemap.xml') {
    const sitemapPath = staticRoot ? resolve(staticRoot, 'sitemap.xml') : null;
    const content = path === '/robots.txt' ? renderRobots(publicOrigin)
      : sitemapPath && existsSync(sitemapPath)
        ? renderSitemap(publicOrigin, getExplorerSitemapPaths(readFileSync(sitemapPath, 'utf8')))
        : renderSitemap(publicOrigin);
    response.writeHead(200, {
      'Content-Type': path === '/robots.txt' ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(method === 'HEAD' ? undefined : content);
    return;
  }
  requireValue(staticRoot, '프런트엔드 개발 서버를 이용해 주세요.', 404);
  if (path === '/explorer') {
    response.writeHead(301, { Location: '/university-explorer/' });
    response.end();
    return;
  }
  const seoPath = path.endsWith('/index.html') ? path.slice(0, -'/index.html'.length) || '/' : path;
  const route = getRoute(seoPath);
  const isExplorerApp = path === '/university-explorer' || path.startsWith('/university-explorer/');
  if (path === '/university-explorer') {
    response.writeHead(301, { Location: '/university-explorer/' });
    response.end();
    return;
  }
  if (route.found && route.path !== path) {
    response.writeHead(301, { Location: route.path + url.search });
    response.end();
    return;
  }
  if (isExplorerApp && !extname(path)) {
    const explorerRoute = readExplorerRoute({ pathname: path });
    if (explorerRoute.type !== 'not-found' && explorerRoute.path !== path) {
      response.writeHead(301, { Location: explorerRoute.path + url.search });
      response.end();
      return;
    }
  }
  const root = resolve(staticRoot);
  const target = resolve(root, `.${decodeURIComponent(path)}`);
  requireValue(target === root || target.startsWith(root + sep), '잘못된 경로입니다.', 400);
  const isAsset = Boolean(extname(target));
  if (isAsset) requireValue(existsSync(target) && statSync(target).isFile(), '파일을 찾을 수 없습니다.', 404);
  const explorerPage = isExplorerApp ? resolve(target, 'index.html') : null;
  const asset = isAsset ? target : route.found ? resolve(target, 'index.html')
    : isExplorerApp ? existsSync(explorerPage) ? explorerPage : resolve(root, 'university-explorer/index.html') : resolve(root, '404.html');
  requireValue(existsSync(asset), '먼저 npm run build를 실행해 주세요.', 503);
  const seo = !isExplorerApp && extname(asset) === '.html' ? getPageSeo(seoPath, publicOrigin) : null;
  const appAssetStat = isExplorerApp && isAsset ? statSync(asset) : null;
  const etag = appAssetStat ? `W/"${appAssetStat.size.toString(16)}-${Math.trunc(appAssetStat.mtimeMs).toString(16)}"` : null;
  if (etag && request.headers['if-none-match'] === etag) {
    response.writeHead(304, { ETag: etag, 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' });
    response.end();
    return;
  }
  const contentType = contentTypes[extname(asset)] || 'application/octet-stream';
  const compressible = !seo && ['text/html; charset=utf-8', 'text/javascript', 'text/css', 'application/json; charset=utf-8', 'image/svg+xml'].includes(contentType);
  const acceptsGzip = (request.headers['accept-encoding'] || '').split(',').some((encoding) => {
    const [name, ...parameters] = encoding.trim().split(';');
    return name.toLowerCase() === 'gzip' && !parameters.some((parameter) => /^q=0(?:\.0*)?$/i.test(parameter.trim()));
  });
  const gzip = compressible && acceptsGzip;
  response.writeHead(seo?.status || 200, {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin',
    ...(compressible && { Vary: 'Accept-Encoding' }),
    ...(gzip && { 'Content-Encoding': 'gzip' }),
    ...(isExplorerApp && { 'Cache-Control': 'no-cache', ...(etag && { ETag: etag }) }),
    ...(seo && {
      'X-Robots-Tag': seo.robots,
      'Cache-Control': seo.robots.startsWith('noindex') ? 'no-store' : 'public, max-age=0, must-revalidate',
    }),
  });
  if (method === 'HEAD') {
    response.end();
  } else if (gzip) {
    pipeline(createReadStream(asset), createGzip({ level: zlibConstants.Z_BEST_SPEED }), response, (error) => {
      if (error && !response.destroyed) response.destroy(error);
    });
  } else {
    response.end(seo ? createPublicDocument(readFileSync(asset, 'utf8'), seo) : readFileSync(asset));
  }
}
