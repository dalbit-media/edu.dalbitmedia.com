export function createAnalytics(config, environment = globalThis, reportError = message => console.error(message)) {
  const id = config.measurementId;
  const blocked = environment.navigator?.globalPrivacyControl || environment.navigator?.doNotTrack === '1';
  let choice = null;
  let running = false;
  let scriptInstalled = false;
  let latestPage;
  let sentPage;
  const key = 'university-analytics-consent';
  if (id) {
    try { choice = environment.localStorage.getItem(key); }
    catch (error) { reportError(`분석 설정을 읽지 못했습니다: ${error.message}`); }
  }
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
    if (!id || blocked || choice !== 'granted' || running) return;
    environment.dataLayer = environment.dataLayer || [];
    environment.gtag = gtag;
    environment[`ga-disable-${id}`] = false;
    gtag('consent', scriptInstalled ? 'update' : 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', id, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: new URL(latestPage?.path || '/', environment.location.origin).href,
      page_referrer: environment.document.referrer ? new URL(environment.document.referrer).origin : '',
    });
    if (!scriptInstalled) {
      const script = environment.document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      script.onerror = () => reportError('방문 통계 스크립트를 불러오지 못했습니다. 사이트 탐색은 계속 사용할 수 있습니다.');
      environment.document.head.append(script);
      scriptInstalled = true;
    }
    running = true;
    sendPage();
  }
  function choose(value) {
    if (!['granted', 'denied'].includes(value)) throw new Error('Invalid analytics consent.');
    choice = value;
    try { environment.localStorage.setItem(key, value); }
    catch (error) { reportError(`분석 설정을 저장하지 못해 이번 방문에만 적용됩니다: ${error.message}`); }
    if (value === 'granted') start();
    else {
      environment[`ga-disable-${id}`] = true;
      if (running) gtag('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      running = false;
      sentPage = undefined;
    }
  }
  function track(path, title) {
    latestPage = { path: new URL(path, environment.location.origin).pathname, title };
    sendPage();
  }
  start();
  return { track, choose, enabled: !!id && !blocked, needsConsent: !!id && !blocked && !['granted', 'denied'].includes(choice) };
}

export function mountAnalyticsControls(analytics, document = globalThis.document) {
  if (!analytics.enabled) return;
  const controls = document.createElement('div');
  controls.className = 'analytics-controls';
  controls.innerHTML = `<button class="analytics-settings" aria-controls="analytics-consent">분석 설정</button>
    <dialog id="analytics-consent" aria-labelledby="analytics-title"><h2 id="analytics-title">선택적 방문 통계</h2>
    <p>동의하면 Google Analytics로 방문 페이지를 측정합니다. 검색어·필터 입력은 전송하지 않습니다. 광고 개인화는 사용하지 않으며 거부해도 모든 기능을 이용할 수 있습니다.</p>
    <p><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google 개인정보처리방침</a></p>
    <div><button data-consent="denied">거부</button><button data-consent="granted">허용</button></div></dialog>`;
  document.body.append(controls);
  const dialog = controls.querySelector('dialog');
  controls.querySelector('.analytics-settings').addEventListener('click', () => dialog.showModal());
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-consent]');
    if (!button) return;
    analytics.choose(button.dataset.consent);
    dialog.close();
  });
  if (analytics.needsConsent) dialog.showModal();
}
