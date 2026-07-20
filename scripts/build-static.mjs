import { cp, mkdir, writeFile, readFile, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

const dirs = ['css', 'js', 'images', 'videos', 'documents', 'cms-data', 'blog-posts'];
for (const d of dirs) {
  const src = path.join(root, d);
  if (existsSync(src)) await cp(src, path.join(dist, d), { recursive: true });
}

const entries = await readdir(root);
for (const name of entries) {
  if (!name.endsWith('.html')) continue;
  await cp(path.join(root, name), path.join(dist, name));
}

const routes = [
  ['about', 'about.html'],
  ['features', 'features.html'],
  ['blog', 'blog.html'],
  ['press', 'press.html'],
  ['connect', 'connect.html'],
  ['support', 'support.html'],
  ['privacy-policy', 'privacy-policy.html'],
  ['terms-of-use', 'terms-of-use.html'],
];

const injectBase = (html) =>
  html.includes('<base ')
    ? html
    : html.replace(/<head(\s[^>]*)?>/i, (m) => `${m}\n<base href="/">`);

for (const [route, file] of routes) {
  const src = path.join(root, file);
  if (!existsSync(src)) continue;
  const html = await readFile(src, 'utf8');
  await mkdir(path.join(dist, route), { recursive: true });
  await writeFile(path.join(dist, route, 'index.html'), injectBase(html));
}

const blogDir = path.join(root, 'blog-posts');
if (existsSync(blogDir)) {
  const posts = await readdir(blogDir);
  for (const p of posts) {
    if (!p.endsWith('.html')) continue;
    const slug = p.replace(/\.html$/, '');
    const html = await readFile(path.join(blogDir, p), 'utf8');
    await mkdir(path.join(dist, 'blog-posts', slug), { recursive: true });
    await writeFile(path.join(dist, 'blog-posts', slug, 'index.html'), injectBase(html));
  }
}

console.log('Static build complete.');
