const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const check = process.argv.includes('--check');
const styles = ['base', 'education', 'publications', 'projects', 'theme', 'typography', 'project-figures', 'updates', 'experience'];
const features = ['navigation', 'active-section', 'publication-filters', 'back-to-top', 'footer-year', 'placeholders', 'collaborators'];

// Resolve at build time so content remains available without JavaScript or a server.
const homepage = read('src/layout.html').replace(/\{\{include:([\w/-]+\.html)\}\}/g,
  (_, file) => read(`src/${file}`));
if (homepage.includes('{{include:')) throw new Error('Unresolved homepage include');

// Preserve the existing cascade order, including later theme and typography rules.
const stylesheet = styles.map(name => read(`src/styles/${name}.css`)).join('');
const javascript = features.map(name => {
  const file = `src/scripts/${name}.js`;
  const source = read(file);
  new vm.Script(source, { filename: file });
  return `// Feature: ${name}\n${source}`;
}).join('\n');

let stale = false;
for (const [file, content] of Object.entries({
  'index.html': homepage,
  'css/styles.css': stylesheet,
  'js/main.js': javascript,
})) {
  if (check) {
    if (read(file) !== content) {
      console.error(`Out of date: ${file}. Run npm run build.`);
      stale = true;
    }
  } else {
    fs.writeFileSync(path.join(root, file), content);
    console.log(`Built ${file}`);
  }
}
if (stale) process.exitCode = 1;
else if (check) console.log('Generated files are current; JavaScript syntax is valid.');
