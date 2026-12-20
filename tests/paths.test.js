const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('hosted and offline pages resolve styles, backgrounds and live data', () => {
  const index = read('index.html');
  const css = index.match(/href="([^"?]+\.css)/)[1];
  const bundle = read(index.match(/src="([^"?]+\.js)/)[1]);
  const offline = read('offline.html');
  for (const [, url] of read(css).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
    const asset = path.posix.join(path.posix.dirname(css), url);
    assert.ok(fs.existsSync(path.join(root, asset)), asset);
    assert.ok(offline.includes(asset), asset);
  }
  for (const file of ['data/preferences.json', 'data/nutrition.json']) {
    assert.ok(bundle.includes(file), file);
    JSON.parse(read(file));
  }
});
