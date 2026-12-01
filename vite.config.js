import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { createPublicDocument, DEFAULT_ORIGIN, getPageSeo, renderRobots, renderSitemap, validateSiteOrigin } from './src/seo.js';
import { renderExplorerSiteConfig, validateGoogleAnalyticsId } from './src/explorerConfig.js';
import { readRoute as readExplorerRoute } from './public/university-explorer/src/navigation.js';

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), '');
  const origin = validateSiteOrigin(process.env.PUBLIC_ORIGIN || environment.PUBLIC_ORIGIN || DEFAULT_ORIGIN);
  const measurementId = validateGoogleAnalyticsId(process.env.GOOGLE_ANALYTICS_ID || environment.GOOGLE_ANALYTICS_ID || '');
  let isBuild = false;
  return {
  define: { 'import.meta.env.PUBLIC_ORIGIN': JSON.stringify(origin) },
  plugins: [react(), {
    name: 'public-page-seo',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const path = new URL(context.originalUrl || context.path, origin).pathname;
        return createPublicDocument(html, getPageSeo(path === '/index.html' ? '/' : path, origin));
      },
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = new URL(request.url, origin).pathname;
        if (path === '/explorer') {
          response.writeHead(301, { Location: '/university-explorer/' });
          response.end();
          return;
        }
        if (path === '/robots.txt' || path === '/sitemap.xml') {
          response.setHeader('Content-Type', path === '/robots.txt' ? 'text/plain; charset=utf-8' : 'application/xml; charset=utf-8');
          response.end(path === '/robots.txt' ? renderRobots(origin) : renderSitemap(origin));
          return;
        }
        if (path === '/university-explorer/site-config.js') {
          response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          response.setHeader('Cache-Control', 'no-store');
          response.end(renderExplorerSiteConfig(measurementId, origin));
          return;
        }
        if (path === '/university-explorer' || path.startsWith('/university-explorer/')) {
          const route = readExplorerRoute({ pathname: path });
          if (route.type !== 'not-found' && route.path !== path) {
            response.writeHead(301, { Location: route.path + new URL(request.url, origin).search });
            response.end();
            return;
          }
          if (request.method === 'GET' && request.headers.accept?.includes('text/html') && !extname(path)) {
            response.setHeader('Content-Type', 'text/html; charset=utf-8');
            response.end(readFileSync(resolve(process.cwd(), 'public/university-explorer/index.html')));
            return;
          }
          next();
          return;
        }
        const seo = getPageSeo(path, origin);
        if (request.headers.accept?.includes('text/html')) {
          response.statusCode = seo.status;
          response.setHeader('X-Robots-Tag', seo.robots);
        }
        next();
      });
    },
    configResolved(config) { isBuild = config.command === 'build'; },
    async closeBundle() {
      if (isBuild) {
        const { prerender } = await import('./server/prerender.js');
        await prerender(origin, measurementId);
      }
    },
  }],
  };
});
