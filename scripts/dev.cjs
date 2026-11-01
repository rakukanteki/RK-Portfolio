const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const clients = new Set();
const port = Number(process.env.PORT || 3000);
const build = () => spawnSync(process.execPath, [path.join(__dirname, 'build.cjs')], {
  cwd: root, stdio: 'inherit',
}).status === 0;
if (!build()) process.exit(1);

const reload = '<script>new EventSource("/__reload").onmessage=()=>location.reload();</script>';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.pdf': 'application/pdf', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end(); return; }
  if (pathname === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(': connected\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  const relative = path.relative(root, file);
  // Only public site files belong on the preview server.
  if (relative.startsWith('..') || path.isAbsolute(relative) ||
      !/^(?:index\.html$|(?:projects|assets|css|js)[\\/])/.test(relative)) {
    res.writeHead(404).end(); return;
  }
  fs.readFile(file, (error, content) => {
    if (error) { res.writeHead(404).end(); return; }
    const ext = path.extname(file);
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(ext === '.html' ? content.toString().replace('</body>', reload + '</body>') : content);
  });
});

let timer;
const watchers = ['src', 'projects', 'assets'].map(folder => fs.watch(path.join(root, folder), { recursive: true }, () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (build()) {
      for (const client of clients) client.write('data: reload\n\n');
      console.log('Updated preview.');
    }
  }, 150);
}));
server.on('error', error => { console.error(error.message); process.exit(1); });
server.listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port} — saves rebuild and refresh automatically. Ctrl+C to stop.`));
process.on('SIGINT', () => {
  clearTimeout(timer);
  watchers.forEach(watcher => watcher.close());
  clients.forEach(client => client.end());
  server.close();
});
