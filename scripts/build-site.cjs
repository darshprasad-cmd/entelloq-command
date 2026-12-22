/* Publish runtime files only; review history and test fixtures are not website routes. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = fs.realpathSync(path.resolve(__dirname, '..'));
const output = path.join(root, '.publish');
if (fs.existsSync(output)) {
  assert.ok(!fs.lstatSync(output).isSymbolicLink(), 'Publish directory cannot be a symlink');
  assert.equal(fs.realpathSync(output), output, 'Unexpected publish directory target');
  fs.rmSync(output, {recursive: true});
}
fs.mkdirSync(output);
const files = ['index.html','network.css','launch-realism.css','press.css','launch-motion.js','dissection-media.js','og.jpg','CNAME','assets/founder-portrait.jpg'];
for (const dir of ['launch','previews','dissection','sandbox','press']) {
  for (const name of fs.readdirSync(path.join(root,'assets',dir)).sort()) {
    if (/\.(?:webp|jpg|mp4)$/i.test(name)) files.push(`assets/${dir}/${name}`);
  }
}
for (const file of files) {
  const source = path.join(root,file);
  assert.ok(fs.statSync(source).isFile() && !fs.lstatSync(source).isSymbolicLink(), `Invalid runtime file: ${file}`);
  if (/\.(?:html|css|js)$/.test(file)) {
    assert.doesNotMatch(fs.readFileSync(source,'utf8'), /Quant Entelloq|quant\.entelloq\.com|options in trading|financial markets|company-banner\.jpg/i, `Retired branding in ${file}`);
  }
  fs.mkdirSync(path.dirname(path.join(output,file)), {recursive:true});
  fs.copyFileSync(source,path.join(output,file));
}
fs.writeFileSync(path.join(output,'.nojekyll'),'');
assert.equal(fs.readFileSync(path.join(output,'CNAME'),'utf8').trim(),'entelloq.com');
const html=fs.readFileSync(path.join(output,'index.html'),'utf8');
for (const match of html.matchAll(/\b(?:href|src|data-src)="((?:assets\/|[^\/"#:]+\.(?:css|js|jpg))[^"?#]*)"/g)) {
  assert.ok(fs.existsSync(path.join(output,match[1])), `Missing published asset: ${match[1]}`);
}
console.log(`Built ${files.length+1} runtime files. HTML: ${Buffer.byteLength(html)} bytes. Historical docs and QA fixtures excluded.`);
