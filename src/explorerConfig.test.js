import assert from 'node:assert/strict';
import test from 'node:test';
import { renderExplorerSiteConfig, validateGoogleAnalyticsId } from './explorerConfig.js';

test('Google Analytics measurement ID is optional and validated', () => {
  assert.equal(validateGoogleAnalyticsId(''), '');
  assert.equal(validateGoogleAnalyticsId(' G-ABCDEF1234 '), 'G-ABCDEF1234');
  assert.throws(() => validateGoogleAnalyticsId('UA-123456'), /valid GA4 measurement ID/);
  assert.throws(() => validateGoogleAnalyticsId('G-123";alert(1)//'), /valid GA4 measurement ID/);
});

test('explorer config contains only the validated ID and public site URL', () => {
  assert.equal(
    renderExplorerSiteConfig('G-ABCDEF1234', 'https://dalbit.example'),
    'export const publicConfig = {"measurementId":"G-ABCDEF1234","siteUrl":"https://dalbit.example"};\n',
  );
  const config = renderExplorerSiteConfig('', 'https://example.test</script>');
  assert.doesNotMatch(config, /</);
  assert.match(config, /test\\u003c\/script>/);
});
