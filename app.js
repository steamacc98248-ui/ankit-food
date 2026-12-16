const gameSearch = document.getElementById('game-search');
const gameGrid = document.getElementById('games-grid');
const filters = [...document.querySelectorAll('.filter')];
let games = [];
let activeFilter = 'all';

function renderGames() {
  const query = gameSearch.value.trim().toLowerCase();
  const shown = games.filter(game => {
    const text = (game.name + ' ' + (game.genres || []).join(' ')).toLowerCase();
    const category = (game.category || 'all').toLowerCase();
    return (activeFilter === 'all' || category === activeFilter) && text.includes(query);
  });
  gameGrid.innerHTML = '';
  shown.forEach(game => {
    const card = document.createElement('article');
    card.className = 'game-card';
    const art = document.createElement('div');
    art.className = 'game-art game-art-live';
    if (game.background_image) art.style.backgroundImage = 'linear-gradient(0deg,#10151bd9,#10151b30),url("' + game.background_image + '")';
    const number = document.createElement('span'); number.className = 'game-number'; number.textContent = 'GAME / ' + game.id;
    const tag = document.createElement('span'); tag.className = 'game-tag'; tag.textContent = (game.genres || ['GAME']).slice(0,2).join(' · ').toUpperCase();
    art.append(number,tag);
    const body = document.createElement('div'); body.className = 'card-body';
    const info = document.createElement('div'); const title = document.createElement('h3'); title.textContent = game.name;
    const detail = document.createElement('p'); detail.textContent = game.released ? 'Released ' + game.released : 'Game database';
    info.append(title,detail);
    const link = document.createElement('a'); link.className = 'arrow-circle'; link.href = game.url || '#'; link.target = '_blank'; link.rel = 'noopener'; link.textContent = '↗';
    body.append(info,link); card.append(art,body); gameGrid.append(card);
  });
  if (!shown.length) {
    const note = document.createElement('p'); note.className = 'loading-state';
    note.textContent = games.length ? 'No games match your search.' : 'The game database has not synced yet.';
    gameGrid.append(note);
  }
}
async function loadGames() {
  try { const response = await fetch('data/games.json'); if (!response.ok) throw new Error('Not synced'); const data = await response.json(); games = data.results || []; }
  catch (error) { games = []; }
  renderGames();
}
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.classList.toggle('active', item === button));
  activeFilter = button.dataset.filter;
  renderGames();
}));
gameSearch.addEventListener('input', renderGames);
loadGames();

async function loadNews() {
  const grid = document.getElementById('news-grid');
  if (!grid) return;
  try {
    const response = await fetch('data/news.json');
    if (!response.ok) throw new Error('Not synced');
    const data = await response.json();
    grid.innerHTML = '';
    (data.articles || []).slice(0,9).forEach(article => {
      const card = document.createElement('article'); card.className = 'news-card';
      const meta = document.createElement('div'); meta.className = 'news-meta';
      const source = document.createElement('span'); source.textContent = article.source || 'Gaming news';
      const date = document.createElement('time'); date.textContent = article.published ? new Date(article.published).toLocaleDateString() : '';
      meta.append(source,date);
      const image = document.createElement('img'); image.className = 'news-image'; image.alt = ''; image.loading = 'lazy'; image.src = article.image || 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=900&q=75';
      const title = document.createElement('h3'); title.textContent = article.title;
      const summary = document.createElement('p'); summary.textContent = article.summary || 'Read the full story at the original source.';
      // Only send readers to the original publisher article, never to a repo or relative URL.
      let articleUrl = '';
      try {
        const parsedUrl = new URL(article.url || '');
        const host = parsedUrl.hostname.toLowerCase().replace(/^www\\./, '');
        const allowedHost = host === 'pcgamer.com' || host.endsWith('.pcgamer.com') ||
          host === 'ign.com' || host.endsWith('.ign.com');
        if (parsedUrl.protocol === 'https:' && allowedHost) articleUrl = parsedUrl.href;
      } catch (_) {}

      if (articleUrl) {
        const link = document.createElement('a');
        link.className = 'text-link';
        link.href = articleUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Read more ↗';
        card.append(image,meta,title,summary,link);
      } else {
        card.append(image,meta,title,summary);
      }
      grid.append(card);
    });
    if (!grid.children.length) throw new Error('No stories');
  } catch (error) {
    grid.innerHTML = '<p class="loading-state">Gaming news will appear after the first automatic sync.</p>';
  }
}
loadNews();

const menuToggle = document.getElementById('menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

const dialog = document.getElementById('report-dialog');
const openButtons = ['open-report','open-report-bottom','open-report-join'];
openButtons.forEach(id => document.getElementById(id).addEventListener('click', () => dialog.showModal()));
document.getElementById('close-report').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const reportForm = document.getElementById('report-form');
const reportList = document.getElementById('report-list');
const savedReports = JSON.parse(localStorage.getItem('gameCircuitReports') || '[]');
function renderReports() {
  savedReports.slice().reverse().forEach(report => {
    const item = document.createElement('article');
    item.className = 'report-item';
    const status = document.createElement('span');
    status.className = 'status status-new';
    status.textContent = 'COMMUNITY';
    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = report.title;
    const meta = document.createElement('p');
    meta.textContent = report.game + ' · Community submission';
    details.append(title, meta);
    const arrow = document.createElement('span');
    arrow.className = 'report-arrow';
    arrow.textContent = '↗';
    item.append(status, details, arrow);
    reportList.prepend(item);
  });
}
renderReports();

reportForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(reportForm);
  const report = {
    title: String(data.get('title')).trim(),
    game: String(data.get('game')).trim(),
    details: String(data.get('details')).trim(),
    createdAt: new Date().toISOString()
  };
  if (!report.title || !report.game || !report.details) return;
  savedReports.push(report);
  localStorage.setItem('gameCircuitReports', JSON.stringify(savedReports));
  const success = document.getElementById('form-success');
  success.hidden = false;
  reportForm.reset();
  renderReports();
  setTimeout(() => {
    dialog.close();
    success.hidden = true;
  }, 1400);
});

document.getElementById('view-reports').addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('report-list').scrollIntoView({behavior:'smooth',block:'center'});
});
document.getElementById('year').textContent = new Date().getFullYear();