import assert from 'node:assert/strict';
import test from 'node:test';
import { createAnalytics } from '../public/university-explorer/src/analytics.js';

function createEnvironment() {
  const scripts = [];
  return {
    scripts,
    navigator: {},
    location: { origin: 'https://example.test' },
    document: {
      referrer: '',
      createElement: () => ({}),
      head: { append: script => scripts.push(script) },
    },
  };
}

test('configured analytics starts by default without a consent dialog', () => {
  const environment = createEnvironment();
  const analytics = createAnalytics({ measurementId: 'G-ABCDEF1234' }, environment);

  assert.equal(environment.scripts.length, 1);
  assert.equal(environment.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-ABCDEF1234');
  assert.ok(environment.dataLayer.some(([type, action, settings]) =>
    type === 'consent' && action === 'default' && settings.analytics_storage === 'granted'));

  analytics.track('/university-explorer/', '대학 탐색기');
  assert.ok(environment.dataLayer.some(([type, event, details]) =>
    type === 'event' && event === 'page_view' && details.page_path === '/university-explorer/'));
});

test('analytics remains disabled without an ID or when browser privacy controls block it', () => {
  const noIdEnvironment = createEnvironment();
  createAnalytics({ measurementId: '' }, noIdEnvironment);
  assert.equal(noIdEnvironment.scripts.length, 0);

  const privateEnvironment = createEnvironment();
  privateEnvironment.navigator.globalPrivacyControl = true;
  createAnalytics({ measurementId: 'G-ABCDEF1234' }, privateEnvironment);
  assert.equal(privateEnvironment.scripts.length, 0);
});
