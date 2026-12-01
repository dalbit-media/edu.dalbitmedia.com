const appBasePath = '/university-explorer';
export const homePath = `${appBasePath}/`;
const appPath = path => path === '/' ? homePath : `${appBasePath}${path}`;
export const directoryPath = appPath('/universities/');

export const universityPath = id => appPath(`/university/${encodeURIComponent(id)}/`);
export const rankingPath = id => appPath(id ? `/rankings/${encodeURIComponent(id)}/` : '/rankings/');

export function readRoute(location = globalThis.location) {
  const requestedPath = location.hash?.startsWith('#/') ? location.hash.slice(1) : location.pathname;
  const path = requestedPath.startsWith(appBasePath) ? requestedPath.slice(appBasePath.length) || '/' : requestedPath;
  if (path === '/' || path === '') return { type: 'home', path: appPath('/') };
  if (/^\/universities\/?$/.test(path)) return { type: 'directory', path: appPath('/universities/') };
  if (/^\/rankings\/?$/.test(path)) return { type: 'national', path: rankingPath() };
  const match = /^\/(university|rankings)\/([a-zA-Z0-9_-]+)\/?$/.exec(path);
  if (match) return { type: match[1] === 'university' ? 'university' : 'department', id: match[2], path: appPath(`/${match[1]}/${match[2]}/`) };
  return { type: 'not-found', path: appPath(path) };
}

export function currentUniversityId() {
  const route = readRoute();
  return route.type === 'university' ? route.id : null;
}

export function navigate(path, { replace = false } = {}) {
  const targetPath = path.startsWith(appBasePath) ? path : appPath(path);
  const url = new URL(targetPath, location.origin);
  if (url.origin !== location.origin) throw new Error('App navigation must remain on this site.');
  history[replace ? 'replaceState' : 'pushState'](null, '', url.pathname + url.search);
  window.dispatchEvent(new Event('app:navigate'));
}
