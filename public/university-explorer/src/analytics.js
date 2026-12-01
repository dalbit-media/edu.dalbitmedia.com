export function createAnalytics(config, environment = globalThis, reportError = message => console.error(message)) {
  const id = config.measurementId;
  const blocked = environment.navigator?.globalPrivacyControl || environment.navigator?.doNotTrack === '1';
  let running = false;
  let latestPage;
  let sentPage;
  const gtag = (...args) => environment.dataLayer.push(args);
  function sendPage() {
    if (!running || !latestPage || sentPage === latestPage.path) return;
    const page = {
      page_title: latestPage.title, page_path: latestPage.path,
      page_location: new URL(latestPage.path, environment.location.origin).href,
    };
    gtag('set', page);
    gtag('event', 'page_view', page);
    sentPage = latestPage.path;
  }
  function start() {
    if (!id || blocked || running) return;
    environment.dataLayer = environment.dataLayer || [];
    environment.gtag = gtag;
    environment[`ga-disable-${id}`] = false;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', id, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: new URL(latestPage?.path || '/', environment.location.origin).href,
      page_referrer: environment.document.referrer ? new URL(environment.document.referrer).origin : '',
    });
    const script = environment.document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    script.onerror = () => reportError('방문 통계 스크립트를 불러오지 못했습니다. 사이트 탐색은 계속 사용할 수 있습니다.');
    environment.document.head.append(script);
    running = true;
    sendPage();
  }
  function track(path, title) {
    latestPage = { path: new URL(path, environment.location.origin).pathname, title };
    sendPage();
  }
  start();
  return { track };
}
