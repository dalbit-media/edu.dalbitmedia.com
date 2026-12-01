import assert from 'node:assert/strict';
import test from 'node:test';
import { mountAnalyticsControls } from '../public/university-explorer/src/analytics.js';

test('analytics consent dialog opens only when requested from settings', () => {
  const listeners = new Map();
  const dialog = { opened: 0, showModal() { this.opened += 1; }, close() {} };
  const settings = { addEventListener(type, listener) { listeners.set(type, listener); } };
  const controls = {
    className: '',
    innerHTML: '',
    addEventListener() {},
    querySelector(selector) {
      if (selector === 'dialog') return dialog;
      if (selector === '.analytics-settings') return settings;
      throw new Error(`Unexpected selector: ${selector}`);
    },
  };
  const document = { createElement: () => controls, body: { append() {} } };

  mountAnalyticsControls({ enabled: true, needsConsent: true }, document);
  assert.equal(dialog.opened, 0);

  listeners.get('click')();
  assert.equal(dialog.opened, 1);
});
