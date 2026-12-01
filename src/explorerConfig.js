export function validateGoogleAnalyticsId(value = '') {
  if (typeof value !== 'string') throw new TypeError('GOOGLE_ANALYTICS_ID must be a string.');
  const measurementId = value.trim();
  if (measurementId && !/^G-[A-Z0-9]{6,}$/.test(measurementId)) {
    throw new Error('GOOGLE_ANALYTICS_ID must be a valid GA4 measurement ID such as G-XXXXXXXXXX.');
  }
  return measurementId;
}

export function renderExplorerSiteConfig(measurementId, siteUrl) {
  const config = { measurementId: validateGoogleAnalyticsId(measurementId), siteUrl };
  return `export const publicConfig = ${JSON.stringify(config).replace(/</g, '\\u003c')};\n`;
}
