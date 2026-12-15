// Syntax-check every inline <script> in an HTML file and every assets/js/*.js file.
// Usage: node tools/check.js [files/index.html]
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = process.argv[2] || path.join(__dirname, '..', 'files', 'index.html');
const src = fs.readFileSync(html, 'utf8');
let bad = 0, n = 0;
const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let m;
while ((m = re.exec(src))) {
  n++;
  const line = src.slice(0, m.index).split('\n').length;
  try { new vm.Script(m[1], { filename: `${path.basename(html)}#script${n}` }); }
  catch (e) { bad++; console.log(`FAIL inline script ${n} (starts at line ${line}): ${e.message}`); }
}
const jsDir = path.join(path.dirname(html), 'assets', 'js');
for (const f of fs.existsSync(jsDir) ? fs.readdirSync(jsDir).filter(f => f.endsWith('.js')) : []) {
  try { new vm.Script(fs.readFileSync(path.join(jsDir, f), 'utf8'), { filename: f }); }
  catch (e) { bad++; console.log(`FAIL ${f}: ${e.message}`); }
}
const mirror = path.join(path.dirname(html), 'rng-gauntlet.html');
if (fs.existsSync(mirror) && fs.readFileSync(mirror, 'utf8') !== src) console.log('WARN rng-gauntlet.html is out of sync with index.html');
console.log(bad ? `${bad} file(s) failed` : `OK: ${n} inline scripts + assets/js all parse`);
process.exit(bad ? 1 : 0);
