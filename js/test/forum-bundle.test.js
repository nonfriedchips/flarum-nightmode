const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const bundle = fs.readFileSync(path.join(__dirname, '../dist/forum.js'), 'utf8');

function createHarness({ cookieTheme, preferences = {} } = {}) {
  const cookies = new Map();
  const events = [];
  const saveCalls = [];
  const timeline = [];
  const warnings = [];
  const light = { href: 'day.css', className: 'nightmode-light', media: 'all' };
  const dark = { href: 'night.css', className: 'nightmode-dark', media: 'not all' };
  const colorScheme = { content: 'light' };

  if (cookieTheme !== undefined) {
    cookies.set('flarum_nightmode', String(cookieTheme));
  }

  const document = {
    querySelector(selector) {
      if (selector === 'link.nightmode-light[rel=stylesheet]') return light;
      if (selector === 'link.nightmode-dark[rel=stylesheet]') return dark;
      if (selector === 'meta[name="color-scheme"]') return colorScheme;

      return null;
    },
    dispatchEvent(event) {
      events.push(event);
      timeline.push('theme');
    },
    get cookie() {
      return Array.from(cookies, ([key, value]) => `${key}=${value}`).join('; ');
    },
    set cookie(serialized) {
      const [pair, ...attributes] = serialized.split('; ');
      const separator = pair.indexOf('=');
      const key = decodeURIComponent(pair.slice(0, separator));
      const value = decodeURIComponent(pair.slice(separator + 1));
      const expired = attributes.some((attribute) => attribute.startsWith('Expires=') && new Date(attribute.slice(8)) < new Date());

      if (!value || expired) {
        cookies.delete(key);
      } else {
        cookies.set(key, value);
      }
    },
  };

  const user = {
    preferences: () => preferences,
    savePreferences(payload) {
      saveCalls.push(payload);
      timeline.push('save');

      // Deliberately never resolve and do not update the model. The switch must
      // be driven entirely by the cookie and the already-loaded stylesheets.
      return new Promise(() => {});
    },
  };

  const app = {
    session: { user },
    forum: { attribute: () => 0 },
    data: {},
    initializers: { add: () => {} },
    translator: { trans: () => '' },
  };

  class StubComponent {
    static component() {
      return {};
    }
  }

  const compat = {
    'common/app': app,
    'forum/app': app,
    'common/extend': { extend: () => {} },
    'common/components/Page': class {},
    'forum/components/SettingsPage': class {},
    'forum/components/SessionDropdown': class {},
    'forum/components/HeaderSecondary': class {},
    'common/components/Button': StubComponent,
    'common/components/LoadingIndicator': StubComponent,
    'common/components/Select': StubComponent,
    'common/components/FieldSet': StubComponent,
    'common/components/Switch': StubComponent,
  };

  const module = { exports: {} };

  vm.runInNewContext(
    bundle,
    {
      flarum: { core: { compat } },
      location: { protocol: 'http:' },
      window: { matchMedia: () => ({ matches: false, addEventListener: () => {} }) },
      CustomEvent: class {
        constructor(type, options) {
          this.type = type;
          this.detail = options.detail;
        }
      },
      document,
      m: () => ({}),
      module,
      exports: module.exports,
      console: { ...console, warn: (message) => warnings.push(message) },
    },
    { filename: 'forum.js' }
  );

  return {
    exports: module.exports,
    app,
    cookies,
    events,
    saveCalls,
    timeline,
    warnings,
    light,
    dark,
    colorScheme,
  };
}

test('an account theme switch is immediate even when saving never resolves', () => {
  const harness = createHarness({
    preferences: { fofNightMode: 1, fofNightMode_perDevice: false },
  });

  harness.exports.switchTheme.switchTheme();

  assert.equal(harness.saveCalls.length, 1);
  assert.equal(harness.saveCalls[0].fofNightMode, 2);
  assert.deepEqual(harness.timeline, ['theme', 'save']);
  assert.equal(harness.cookies.get('flarum_nightmode'), '2');
  assert.equal(harness.light.media, 'not all');
  assert.equal(harness.dark.media, 'all');
  assert.equal(harness.colorScheme.content, 'dark');
  assert.equal(harness.events.length, 1);
  assert.equal(harness.events[0].detail, 'night');
  assert.equal(harness.light.href, 'day.css');
  assert.equal(harness.dark.href, 'night.css');
});

test('a cookie preference takes priority over the backend preference', () => {
  const harness = createHarness({
    cookieTheme: 1,
    preferences: { fofNightMode: 2, fofNightMode_perDevice: false },
  });

  assert.equal(harness.exports.getTheme(), 1);
});

test('the backend preference is used when the cookie is absent', () => {
  const harness = createHarness({
    preferences: { fofNightMode: 2, fofNightMode_perDevice: false },
  });

  assert.equal(harness.exports.getTheme(), 2);
});

test('an invalid cookie is ignored and removed in favor of the backend preference', () => {
  const harness = createHarness({
    cookieTheme: 'invalid',
    preferences: { fofNightMode: 2, fofNightMode_perDevice: false },
  });

  assert.equal(harness.exports.getTheme(), 2);

  harness.exports.setSelectedTheme.setTheme();

  assert.equal(harness.cookies.has('flarum_nightmode'), false);
  assert.equal(harness.warnings.length, 1);
  assert.equal(harness.light.media, 'not all');
  assert.equal(harness.dark.media, 'all');
});

test('per-device mode switches locally without saving the account preference', () => {
  const harness = createHarness({
    preferences: { fofNightMode: 1, fofNightMode_perDevice: true },
  });

  harness.exports.switchTheme.switchTheme();

  assert.deepEqual(harness.saveCalls, []);
  assert.equal(harness.cookies.get('flarum_nightmode'), '2');
  assert.equal(harness.light.media, 'not all');
  assert.equal(harness.dark.media, 'all');
});
