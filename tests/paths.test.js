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

test('recurring meals reuse photos across weeks without replacing explicit photos', () => {
  const reuse = require('node:vm').runInNewContext(read('src/recipePhotos.js') + '\nreuseRecipePhotos');
  const weeks = JSON.parse(read('offline.html').split('window.MEAL_PLAN_DATA=')[1].split(';</script>')[0]).weeks;
  const repeated = {name:' Vanilla-Pecan  Yogurt '};
  const custom = {name:'Vanilla-pecan yogurt', photo:{src:'custom.webp'}};
  const unrelated = {name:'Raspberry yogurt'};
  reuse([{dinners:[repeated, unrelated, custom]}, ...weeks]);
  assert.equal(repeated.photo.src, 'assets/recipes/vanilla-pecan-yogurt.webp');
  assert.equal(custom.photo.src, 'custom.webp');
  assert.equal(unrelated.photo, undefined);
  const choices = id => weeks.find(w=>w.id===id).laineChoices.flatMap(g=>g.options);
  const earlier = choices('2026-W51').filter(m=>m.photo);
  for (const name of ['Cheddar & pork bites', 'Pecan yogurt cream', 'Creamed cottage & almond crunch', 'Creamy Oikos with pecans']) {
    assert.ok(earlier.some(m=>m.name===name), name);
  }
  assert.equal(earlier.find(m=>m.name==='Pecan yogurt cream').photo.src, repeated.photo.src);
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
