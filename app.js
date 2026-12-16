const gameSearch = document.getElementById('game-search');
const gameCards = [...document.querySelectorAll('.game-card')];
const filters = [...document.querySelectorAll('.filter')];
const emptyState = document.getElementById('game-empty');
let activeFilter = 'all';

function filterGames() {
  const query = gameSearch.value.trim().toLowerCase();
  let visible = 0;
  gameCards.forEach(card => {
    const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
    const matchesSearch = card.dataset.name.includes(query) || card.textContent.toLowerCase().includes(query);
    const show = matchesCategory && matchesSearch;
    card.hidden = !show;
    if (show) visible++;
  });
  emptyState.hidden = visible !== 0;
}
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(item => item.classList.toggle('active', item === button));
  activeFilter = button.dataset.filter;
  filterGames();
}));
gameSearch.addEventListener('input', filterGames);

document.getElementById('focus-search').addEventListener('click', () => {
  document.getElementById('games').scrollIntoView({behavior:'smooth'});
  setTimeout(() => gameSearch.focus(), 350);
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.getElementById('games').scrollIntoView({behavior:'smooth'});
    setTimeout(() => gameSearch.focus(), 350);
  }
});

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