const shell = document.querySelector('#site-shell');
const contextLabels = { academic: 'Cursus académique', professional: 'Professionnel', personal: 'Personnel' };
let portfolio;

const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const monthLabel = (value) => {
  if (!value) return '';
  const [year, month] = String(value).slice(0, 7).split('-');
  return month ? `${new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(new Date(Number(year), Number(month) - 1, 1))} ${year}` : '';
};
const projectPeriod = (project) => {
  const start = monthLabel(project.started_on);
  const end = monthLabel(project.completed_on);
  return start && end && start !== end ? `${start} — ${end}` : start || end;
};
const tags = (text = '') => String(text).split(',').map((tag) => tag.trim()).filter(Boolean);
const projectImage = (image) => image.src;

async function requestJson(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  let data = {};
  try { data = await response.json(); } catch { data = {}; }
  if (!response.ok) throw new Error(data.error || `Erreur ${response.status}`);
  return data;
}

function header(active = '') {
  return `<header class="topbar"><a class="wordmark" href="/" aria-label="Gameliel Steinberg, accueil">GS<span>.</span></a><nav aria-label="Navigation principale"><a ${active === 'journey' ? 'aria-current="page"' : ''} href="/#parcours">Parcours</a><a ${active === 'projects' ? 'aria-current="page"' : ''} href="/projects">Projets</a><a class="nav-contact" ${active === 'contact' ? 'aria-current="page"' : ''} href="/contact">Contact <span>↗</span></a></nav></header>`;
}

function footer() {
  return `<footer class="footer"><span>© ${new Date().getFullYear()} · Portfolio de Gameliel Steinberg</span><span>Conçu avec curiosité <b>✳</b></span><a href="/contact">Contact</a></footer>`;
}

function frame(content, active = '') {
  shell.innerHTML = `${header(active)}${content}${footer()}`;
}

function card(project) {
  const cover = project.images?.[0];
  const image = cover
    ? `<img src="${esc(projectImage(cover))}" alt="${esc(cover.alt_text || `Image de couverture du projet ${project.title}`)}" loading="lazy">`
    : project.image_url
      ? `<img src="${esc(project.image_url)}" alt="Illustration du projet ${esc(project.title)}" loading="lazy">`
      : `<div class="visual-placeholder"><span>${esc(String(project.domain || 'IT').slice(0, 2).toUpperCase())}</span><i>↗</i></div>`;
  return `<article class="project-card"><a class="project-visual" href="/project/${encodeURIComponent(project.slug)}">${image}</a><div class="project-meta"><span>${esc(contextLabels[project.context] || 'Projet')}${project.context_detail ? ` · ${esc(project.context_detail)}` : ''}</span><span>${esc(project.domain)}</span></div>${projectPeriod(project) ? `<div class="project-date">${esc(projectPeriod(project))}</div>` : ''}<h3><a href="/project/${encodeURIComponent(project.slug)}">${esc(project.title)}</a></h3><p>${esc(project.summary)}</p><div class="tags">${tags(project.technologies).map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div></article>`;
}

function renderHome() {
  const projects = portfolio.projects.slice().sort((a, b) => Number(b.featured) - Number(a.featured) || String(b.started_on || '').localeCompare(String(a.started_on || ''))).slice(0, 3);
  const milestones = portfolio.milestones;
  frame(`<main>
    <section class="hero wrap"><div class="hero-copy"><div class="eyebrow"><span class="pulse"></span> ÉTUDIANT EN INFORMATIQUE · EPITECH</div><p class="hero-name">Gameliel Steinberg</p><h1>Je transforme<br>les <em>idées</em> en<br>projets concrets<span class="period">.</span></h1><p class="hero-intro">Étudiant en pré-MSC, j’explore le développement logiciel et le web en construisant des projets utiles, solides et bien pensés.</p><div class="hero-actions"><a class="button button-dark" href="/projects">Explorer mes projets <span>↗</span></a><a class="button button-outline" href="/assets/cv-gameliel-steinberg.pdf" download="CV-Gameliel-Steinberg.pdf">Télécharger mon CV <span aria-hidden="true">↓</span></a><a class="text-link" href="/contact">Me contacter <span>↗</span></a></div></div><div class="hero-art hero-portrait"><img class="hero-portrait-image" src="/assets/profile.jpg" alt="Portrait de Gameliel Steinberg, étudiant en informatique à Epitech" fetchpriority="high"><span class="portrait-caption">EPITECH · PRÉ-MSC</span></div><a class="scroll-hint" href="#parcours"><span></span> DÉFILER POUR DÉCOUVRIR</a></section>
    <section class="intro-band"><div class="wrap intro-grid"><span class="section-kicker">01 / À PROPOS</span><p>Curieux de nature et orienté vers la pratique, j’aime comprendre <strong>comment les choses fonctionnent</strong>, puis les construire. Mon parcours à Epitech m’apprend à avancer en équipe, à expérimenter et à transformer les problèmes en solutions.</p><span class="intro-mark">✳</span></div></section>
    <section class="wrap journey section" id="parcours"><div class="section-heading"><div><span class="section-kicker">02 / PARCOURS</span><h2>En mouvement<span class="period">.</span></h2></div><span class="heading-note">Une formation qui se construit<br>projet après projet.</span></div><div class="timeline">${milestones.length ? milestones.map((item) => `<div class="timeline-item"><span class="timeline-date">${esc(item.period_label)}</span><div><h3>${esc(item.title)} · ${esc(item.institution)}</h3><p>${esc(item.description)}</p></div><span class="timeline-dot"></span></div>`).join('') : '<p class="empty-admin">Le parcours sera bientôt renseigné.</p>'}</div></section>
    <section class="projects-band"><div class="wrap section"><div class="section-heading"><div><span class="section-kicker">03 / SÉLECTION</span><h2>Projets récents<span class="period">.</span></h2></div><a class="text-link" href="/projects">Tous les projets <span>↗</span></a></div>${projects.length ? `<div class="project-grid">${projects.map(card).join('')}</div>` : '<div class="empty-state"><span>✳</span><p>Les projets arrivent bientôt.</p></div>'}</div></section>
    <section class="wrap skills section"><div><span class="section-kicker">04 / BOÎTE À OUTILS</span><h2>Apprendre en<br>faisant<span class="period">.</span></h2></div><div class="skill-list"><span>Développement web</span><span>Algorithmique</span><span>Conception logicielle</span><span>Git & travail d’équipe</span><span>Docker</span><span>Automatisation & workflows GitHub</span></div></section><section class="contact-band"><div class="wrap contact-inner"><span class="section-kicker">UNE IDÉE, UNE QUESTION ?</span><h2>Parlons-en<span class="period">.</span></h2><a class="button button-light" href="/contact">Me contacter <span>↗</span></a></div></section>
  </main>`);
}

function projectFilters(projects) {
  const unique = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), 'fr', { sensitivity: 'base' }));
  const option = (value, label = value) => `<option value="${esc(String(value).toLocaleLowerCase('fr-FR'))}">${esc(label)}</option>`;
  const details = unique(projects.map((p) => p.context_detail));
  const orgs = unique(projects.map((p) => p.organization));
  const years = unique(projects.map((p) => p.started_on ? String(p.started_on).slice(0, 4) : '')).sort().reverse();
  const domains = unique(projects.map((p) => p.domain));
  const technologies = unique(projects.flatMap((p) => tags(p.technologies)));
  return `<div class="filter-row" role="group" aria-label="Filtrer les projets"><label class="filter-field">Contexte<select class="filter-control project-filter" data-filter="context"><option value="">Tous</option>${Object.entries(contextLabels).map(([v, l]) => option(v, l)).join('')}</select></label>${details.length ? `<label class="filter-field">Formation / mission<select class="filter-control project-filter" data-filter="context-detail"><option value="">Toutes</option>${details.map((x) => option(x)).join('')}</select></label>` : ''}${orgs.length ? `<label class="filter-field">Entreprise<select class="filter-control project-filter" data-filter="organization"><option value="">Toutes</option>${orgs.map((x) => option(x)).join('')}</select></label>` : ''}${years.length ? `<label class="filter-field">Année<select class="filter-control project-filter" data-filter="year"><option value="">Toutes</option>${years.map((x) => option(x)).join('')}</select></label>` : ''}<label class="filter-field">Domaine<select class="filter-control project-filter" data-filter="domain"><option value="">Tous</option>${domains.map((x) => option(x)).join('')}</select></label><label class="filter-field">Technologie<select class="filter-control project-filter" data-filter="technology"><option value="">Toutes</option>${technologies.map((x) => option(x)).join('')}</select></label><label class="filter-field">Trier par<select class="filter-control" data-project-sort><option value="recent">Plus récents</option><option value="oldest">Plus anciens</option><option value="title">Titre A à Z</option></select></label><button class="filter-reset" type="button">Réinitialiser</button><span class="filter-result" aria-live="polite"></span></div>`;
}

function renderProjects() {
  const projects = portfolio.projects.slice().sort((a, b) => String(b.started_on || '').localeCompare(String(a.started_on || '')) || String(b.published_at || '').localeCompare(String(a.published_at || '')));
  frame(`<main class="wrap page-main"><div class="page-hero"><span class="section-kicker">SÉLECTION · PORTFOLIO</span><h1>Des idées<br>qui prennent forme<span class="period">.</span></h1><p>Projets académiques, personnels et professionnels : un aperçu de ce que j’apprends en construisant.</p></div>${projects.length ? `${projectFilters(projects)}<div class="project-grid project-grid-large" data-project-grid>${projects.map((p) => `<div class="project-entry" data-context="${esc(p.context)}" data-context-detail="${esc((p.context_detail || '').toLocaleLowerCase('fr-FR'))}" data-organization="${esc((p.organization || '').toLocaleLowerCase('fr-FR'))}" data-year="${esc(p.started_on ? String(p.started_on).slice(0, 4) : '')}" data-started="${esc(p.started_on || '')}" data-title="${esc(p.title.toLocaleLowerCase('fr-FR'))}" data-domain="${esc((p.domain || '').toLocaleLowerCase('fr-FR'))}" data-technologies="${esc((p.technologies || '').toLocaleLowerCase('fr-FR'))}">${card(p)}</div>`).join('')}</div><p class="empty-filter" hidden>Aucun projet ne correspond à ces filtres. Modifie la sélection ou réinitialise-la.</p>` : '<div class="empty-state"><span>✳</span><p>Aucun projet publié pour le moment.</p></div>'}</main>`, 'projects');
  bindProjectFilters();
}

function bindProjectFilters() {
  const grid = document.querySelector('[data-project-grid]');
  if (!grid) return;
  const entries = [...grid.querySelectorAll('.project-entry')];
  const fields = [...document.querySelectorAll('[data-filter]')];
  const sort = document.querySelector('[data-project-sort]');
  const result = document.querySelector('.filter-result');
  const empty = document.querySelector('.empty-filter');
  const apply = () => {
    let visible = 0;
    entries.forEach((entry) => {
      const match = fields.every((field) => !field.value || (entry.dataset[field.dataset.filter.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] || '').includes(field.value));
      entry.hidden = !match;
      if (match) visible++;
    });
    const sorted = entries.slice().sort((a, b) => sort.value === 'title' ? a.dataset.title.localeCompare(b.dataset.title) : sort.value === 'oldest' ? a.dataset.started.localeCompare(b.dataset.started) : b.dataset.started.localeCompare(a.dataset.started));
    sorted.forEach((entry) => grid.append(entry));
    result.textContent = `${visible} projet${visible > 1 ? 's' : ''}`;
    empty.hidden = visible !== 0;
  };
  fields.forEach((field) => field.addEventListener('change', apply));
  sort.addEventListener('change', apply);
  document.querySelector('.filter-reset').addEventListener('click', () => { fields.forEach((field) => { field.value = ''; }); sort.value = 'recent'; apply(); });
  apply();
}

function renderProject(data) {
  const project = data.project;
  const images = data.images || project.images || [];
  document.title = `${project.title} · Gameliel Steinberg`;
  const gallery = images.length ? `<div class="project-gallery">${images.map((image, index) => `<figure class="gallery-item ${index === 0 ? 'gallery-cover' : ''}"><img src="${esc(projectImage(image))}" alt="${esc(image.alt_text || image.caption || project.title)}" loading="${index ? 'lazy' : 'eager'}">${image.caption ? `<figcaption>${esc(image.caption)}</figcaption>` : ''}</figure>`).join('')}</div>` : project.image_url ? `<div class="detail-image"><img src="${esc(project.image_url)}" alt="Illustration de ${esc(project.title)}"></div>` : `<div class="detail-image"><div class="visual-placeholder"><span>${esc(String(project.domain || 'IT').slice(0, 2).toUpperCase())}</span></div></div>`;
  const links = project.repository_url || project.demo_url ? `<div class="detail-links">${project.repository_url ? `<a class="button button-dark" href="${esc(project.repository_url)}" target="_blank" rel="noopener noreferrer">Voir le code ↗</a>` : ''}${project.demo_url ? `<a class="text-link" href="${esc(project.demo_url)}" target="_blank" rel="noopener noreferrer">Voir la démo ↗</a>` : ''}</div>` : '';
  frame(`<main class="wrap project-detail">
    <a class="back-link" href="/projects">← Tous les projets</a>
    <div class="detail-top">
      <span class="section-kicker">${esc(contextLabels[project.context] || 'Projet')} · ${esc(project.domain)}</span>
      <h1>${esc(project.title)}<span class="period">.</span></h1>
      <p class="detail-summary">${esc(project.summary)}</p>
      <div class="project-context-details">${projectPeriod(project) ? `<span>${esc(projectPeriod(project))}</span>` : ''}${project.context_detail ? `<span>${esc(project.context_detail)}</span>` : ''}${project.organization ? `<span>${esc(project.organization)}</span>` : ''}</div>
      <div class="tags">${tags(project.technologies).map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>
      ${links}
    </div>
    ${gallery}
    <div class="detail-body"><span class="section-kicker">À PROPOS DU PROJET</span><div><p>${esc(project.description).replace(/\n/g, '<br>')}</p></div></div>
  </main>`);
}

function renderProjectRoute() {
  const slug = decodeURIComponent(location.pathname.split('/').filter(Boolean).at(-1) || '');
  const project = portfolio.projects.find((item) => item.slug === slug);
  if (!project) {
    frame('<main class="wrap page-main"><div class="empty-state"><span>404</span><p>Ce projet n’existe pas ou n’est pas publié.</p><a class="text-link" href="/projects">Retour aux projets ↗</a></div></main>');
    return;
  }
  renderProject({ project });
}

async function renderContact() {
  frame(`<main class="wrap page-main contact-page"><div class="page-hero"><span class="section-kicker">ÉCHANGEONS</span><h1>Un projet en tête ?<br><em>Parlons-en.</em></h1><p>Pour discuter d’un projet, d’une collaboration ou d’une opportunité, retrouve-moi directement par e-mail ou sur mes profils professionnels.</p></div><div class="contact-link-grid"><a class="contact-link-card" href="mailto:stgameliel@yahoo.fr?subject=Échange%20à%20propos%20de%20mon%20portfolio"><span class="contact-link-type">E-MAIL</span><strong>stgameliel@yahoo.fr</strong><span>Écrire un message ↗</span></a><a class="contact-link-card" href="https://github.com/GamelielSteinberg" target="_blank" rel="noopener noreferrer"><span class="contact-link-type">GITHUB</span><strong>GamelielSteinberg</strong><span>Voir mes projets et mon profil ↗</span></a><a class="contact-link-card" href="https://www.linkedin.com/in/gameliel-steinberg/" target="_blank" rel="noopener noreferrer"><span class="contact-link-type">LINKEDIN</span><strong>Mon profil professionnel</strong><span>Me retrouver sur LinkedIn ↗</span></a></div></main>`, 'contact');
}

async function start() {
  const path = location.pathname;
  try {
    if (path === '/contact' || path === '/contact.html') return renderContact();
    portfolio = await requestJson('/data/portfolio.json');
    if (path === '/projects' || path === '/projects.html') return renderProjects();
    if (path.startsWith('/project/')) return renderProjectRoute();
    if (path === '/' || path === '/index.html') return renderHome();
    frame('<main class="wrap page-main"><div class="empty-state"><span>404</span><p>Cette page n’existe pas.</p><a class="text-link" href="/">Retour à l’accueil ↗</a></div></main>');
  } catch (error) {
    console.error(error);
    frame('<main class="wrap page-main"><div class="empty-state"><span>!</span><p>Le portfolio est momentanément indisponible.</p></div></main>');
  }
}

start();
