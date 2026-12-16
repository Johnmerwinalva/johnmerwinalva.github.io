/* JANO — JOHN MERWIN ALVA PORTFOLIO */

// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
  }));
}

// Portfolio image source list — filenames match the files shown in the user's GitHub folder.
const portfolioItems = [
  ...Array.from({length: 7}, (_, i) => ({src:`/corporate-wear-${i+1}.webp`, category:'corporate', categoryName:'CORPORATE WEAR', number:i+1})),
  ...Array.from({length: 4}, (_, i) => ({src:`/basketball-${i+1}.webp`, category:'basketball', categoryName:'BASKETBALL JERSEY', number:i+1})),
  ...Array.from({length: 5}, (_, i) => ({src:`/cycling-jersey-${i+1}.webp`, category:'cycling', categoryName:'CYCLING JERSEY', number:i+1})),
  {src:'/performance-wear.webp', category:'performance', categoryName:'PERFORMANCE WEAR', number:1},
  {src:'/performance-wear-2.webp', category:'performance', categoryName:'PERFORMANCE WEAR', number:2},
  {src:'/performance-wear-3.webp', category:'performance', categoryName:'PERFORMANCE WEAR', number:3}
];

const gallery = document.querySelector('.portfolio-gallery');
const filterButtons = [...document.querySelectorAll('.portfolio-filter')];
const resultsLabel = document.querySelector('.portfolio-results');
let visibleItems = [...portfolioItems];
let activeIndex = 0;

function renderGallery(filter = 'all') {
  if (!gallery) return;
  visibleItems = portfolioItems.filter(item => filter === 'all' || item.category === filter);
  gallery.replaceChildren();
  visibleItems.forEach((item, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'portfolio-tile';
    card.setAttribute('aria-label', `View ${item.categoryName}, design ${item.number}`);
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = `${item.categoryName} design ${item.number}`;
    img.loading = index < 8 ? 'eager' : 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      card.classList.add('image-missing');
      card.setAttribute('aria-label', `Image not found: ${item.src}`);
    }, {once:true});
    card.append(img);

    // Show the folder/category name once only: on the first tile in each category.
    const previousItem = visibleItems[index - 1];
    const isFirstInCategory = !previousItem || previousItem.category !== item.category;
    if (isFirstInCategory) {
      const overlay = document.createElement('span');
      overlay.className = 'portfolio-tile-overlay';
      const title = document.createElement('span');
      title.className = 'portfolio-tile-title';
      title.textContent = item.categoryName;
      overlay.append(title);
      card.append(overlay);
      card.classList.add('portfolio-folder-start');
    }
    card.addEventListener('click', () => openLightbox(index));
    gallery.append(card);
  });
  if (resultsLabel) {
    const name = filter === 'all' ? 'ALL DESIGNS' : filterButtons.find(b => b.dataset.filter === filter)?.textContent || 'DESIGNS';
    resultsLabel.textContent = `SHOWING ${visibleItems.length} ${name}`;
  }
}

filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(btn => {
    const active = btn === button;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  renderGallery(button.dataset.filter);
}));
renderGallery();

// Full-size image viewer
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox?.querySelector('img');
const lightboxTitle = lightbox?.querySelector('.lightbox-title');
const lightboxCounter = lightbox?.querySelector('.lightbox-counter');
function renderLightbox() {
  if (!lightboxImage || !visibleItems.length) return;
  const item = visibleItems[activeIndex];
  lightboxImage.src = item.src;
  lightboxImage.alt = `${item.categoryName} design ${item.number}`;
  if (lightboxTitle) lightboxTitle.textContent = `${item.categoryName} — DESIGN ${String(item.number).padStart(2,'0')}`;
  if (lightboxCounter) lightboxCounter.textContent = `${String(activeIndex+1).padStart(2,'0')} / ${String(visibleItems.length).padStart(2,'0')}`;
}
function openLightbox(index) {
  if (!lightbox || !lightboxImage) return;
  activeIndex = index;
  renderLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden','false');
  document.body.style.overflow = 'hidden';
  lightbox.querySelector('.lightbox-close')?.focus();
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden','true');
  if (lightboxImage) lightboxImage.src = '';
  document.body.style.overflow = '';
}
function moveLightbox(direction) {
  if (!visibleItems.length) return;
  activeIndex = (activeIndex + direction + visibleItems.length) % visibleItems.length;
  renderLightbox();
}
lightbox?.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
lightbox?.querySelector('.lightbox-prev')?.addEventListener('click', () => moveLightbox(-1));
lightbox?.querySelector('.lightbox-next')?.addEventListener('click', () => moveLightbox(1));
lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => {
  if (!lightbox?.classList.contains('open')) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') moveLightbox(-1);
  if (event.key === 'ArrowRight') moveLightbox(1);
});
let touchStartX = 0;
lightbox?.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, {passive:true});
lightbox?.addEventListener('touchend', event => {
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) > 45) moveLightbox(delta > 0 ? -1 : 1);
}, {passive:true});

// Footer year and active navigation
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), {rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(section => observer.observe(section));
}
