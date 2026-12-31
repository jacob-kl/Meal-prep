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

test('meal cards stay text-only even when an older menu references a thumbnail', () => {
  const offline=read('offline.html');
  const weeks=JSON.parse(offline.split('window.MEAL_PLAN_DATA=')[1].split(';</script>')[0]).weeks;
  assert.ok(weeks.length);
  assert.doesNotMatch(JSON.stringify(weeks),/"photo":|assets\/recipes\//);
  for (const file of ['src/components.js','src/ShireWeek.js','src/Family.js']) {
    assert.doesNotMatch(read(file), /<img|FAMILY_SUPPER|MealHeading/);
  }
  assert.doesNotMatch(read('scripts/build.js'), /family-supper|recipePhotos/);
  assert.match(read('src/Receipts.js'), /<img/);
});

test('recipe images are stored only once', () => {
  const seen = new Map();
  for (const dir of ['assets/recipes', 'weeks']) {
    for (const file of fs.readdirSync(path.join(root, dir), {recursive:true})) {
      if (!file.endsWith('.webp')) continue;
      const bytes = fs.readFileSync(path.join(root, dir, file));
      const hash = require('node:crypto').createHash('sha256').update(bytes).digest('hex');
      assert.ok(!seen.has(hash), file + ' duplicates ' + seen.get(hash));
      seen.set(hash, file);
    }
  }
});
