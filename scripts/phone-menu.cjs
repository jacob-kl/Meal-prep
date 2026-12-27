// The only source of phone menus is the approved registry, never the drafts directory.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

function makeMenu() {
  const theme = read('src/theme.js');
  const active = theme.match(/const CURRENT_WEEK_ID = "(\d{4}-W\d{2})"/)[1];
  const registry = theme.match(/const WEEK_REGISTRY = \[([\s\S]*?)\];/)[1];
  const entries = [...registry.matchAll(/\{\s*id:\s*"(\d{4}-W\d{2})",\s*label:\s*"([^"]+)"([^}]*)\}/g)];
  if (entries.length !== (registry.match(/\bid\s*:/g)||[]).length) throw Error('Unknown registry format');
  const photos = {};
  const weeks = [];
  for (const [,id,label,options] of entries) {
    if (id > active) continue;
    const file = 'weeks/'+id+'/week.json';
    if (!fs.existsSync(path.join(root,file)) && /optional:\s*true/.test(options)) continue;
    const week = JSON.parse(read(file), (key, value) => {
      if (key === 'photo' && value?.src) {
        const src = value.src;
        if (!/^(assets\/recipes|weeks\/\d{4}-W\d{2})\/[\w.-]+\.webp$/.test(src)) throw Error('Unexpected photo '+src);
        photos[src] ||= 'data:image/webp;base64,' + fs.readFileSync(path.join(root,src),'base64');
      }
      return value;
    });
    weeks.push({...week,id,label:week.label||label});
  }
  if (weeks.at(-1)?.id !== active || new Set(weeks.map(w=>w.id)).size !== weeks.length)
    throw Error('Active week missing or duplicated');
  // Feedback and receipt images stay with the household service, outside the APK.
  const menu = {schema:1,active,weeks,photos,recipeBook:require('./recipe-book.cjs'),nutrition:JSON.parse(read('data/nutrition.json')),guide:require('./market-data.cjs')()};
  const revision = crypto.createHash('sha256').update(JSON.stringify(menu)).digest('hex');
  return {revision,menu};
}

function writeMenu(dir) {
  const pack = makeMenu();
  const body = JSON.stringify(pack);
  if (Buffer.byteLength(body) > 12*1024*1024) throw Error('Menu exceeds phone limit');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'menu.json'),body);
  fs.writeFileSync(path.join(dir,'revision.json'),JSON.stringify({revision:pack.revision}));
  console.log('Phone menu',pack.menu.active,pack.menu.weeks.length,'weeks,',Object.keys(pack.menu.photos).length,'photos,',Buffer.byteLength(body),'bytes');
}
if (require.main === module) writeMenu(path.join(root,'sync/menu-assets'));
module.exports = {makeMenu, writeMenu};
