import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const output = path.join(root, '_site');
const base = (process.env.SITE_BASE_PATH || '').replace(/\/+$/, '');
if (base && (!/^\/[A-Za-z0-9._/-]+$/.test(base) || base.split('/').includes('..'))) {
  throw new Error('SITE_BASE_PATH must be an absolute URL path without parent segments.');
}

async function readContent(folder) {
  const directory = path.join(root, 'content', folder);
  const names = (await readdir(directory)).filter((name) => name.endsWith('.json')).sort();
  return Promise.all(names.map(async (name) => {
    const value = JSON.parse(await readFile(path.join(directory, name), 'utf8'));
    if (value.status !== 'published' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug || '') || name !== `${value.slug}.json`) {
      throw new Error(`${folder}/${name}: expected a published entry with a matching slug.`);
    }
    return value;
  }));
}

const projects = await readContent('projects');
const milestones = await readContent('milestones');
await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, 'data'), { recursive: true });
await cp(path.join(root, 'src', 'assets'), path.join(output, 'assets'), { recursive: true });

for (const project of projects) {
  const images = [];
  for (const image of project.images || []) {
    if (typeof image.file !== 'string' || path.basename(image.file) !== image.file || image.file.includes('..')) {
      throw new Error(`${project.slug}: image must have a simple filename.`);
    }
    const destination = path.join(output, 'assets', 'projects', project.slug, image.file);
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(path.join(root, 'content', 'assets', 'projects', project.slug, image.file), destination);
    images.push({
      src: `${base}/assets/projects/${project.slug}/${image.file}`,
      alt_text: image.alt_text || '',
      caption: image.caption || '',
    });
  }
  project.images = images;
}

milestones.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)
  || String(b.published_at || '').localeCompare(String(a.published_at || ''))
  || String(a.title).localeCompare(String(b.title), 'fr'));
await writeFile(path.join(output, 'data', 'portfolio.json'), JSON.stringify({ projects, milestones }, null, 2));

// GitHub Pages serves files from the repository subdirectory.
const prefixLinks = (source) => source
  .replaceAll('href="/', `href="${base}/`)
  .replaceAll('src="/', `src="${base}/`);
const app = prefixLinks(await readFile(path.join(root, 'src', 'assets', 'app.mjs'), 'utf8'))
  .replace("'/data/portfolio.json'", JSON.stringify(`${base}/data/portfolio.json`))
  .replace('const path = location.pathname;', `const path = '/' + location.pathname.slice(${base.length}).split('/').filter((part) => part && part !== 'index.html').join('/');`)
  .replace('location.pathname.split(\'/\').filter(Boolean).at(-1)', "location.pathname.split('/').filter((part) => part && part !== 'index.html').at(-1)");
await writeFile(path.join(output, 'assets', 'app.mjs'), app);

const template = prefixLinks(await readFile(path.join(root, 'src', 'index.html'), 'utf8'));
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
async function writePage(route, title) {
  const directory = path.join(output, ...route.split('/').filter(Boolean));
  await mkdir(directory, { recursive: true });
  const html = title ? template.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)} · Gameliel Steinberg</title>`) : template;
  await writeFile(path.join(directory, 'index.html'), html);
}
await writePage('');
await writePage('projects', 'Projets');
await writePage('contact', 'Contact');
for (const project of projects) await writePage(`project/${project.slug}`, project.title);
await writeFile(path.join(output, '.nojekyll'), '');
await writeFile(path.join(output, '404.html'), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page introuvable</title></head><body><h1>Page introuvable</h1><p><a href="${base}/">Retour à l’accueil</a></p></body></html>`);
console.log(`Site généré avec ${projects.length} projets et ${milestones.length} étapes dans _site/.`);
