
/* JANO — JOHN MERWIN ALVA PORTFOLIO */

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    });
  });
}

// Read portfolio categories and their image lists.
const categoryCards = [...document.querySelectorAll('.category-card')];
const carousels = new Map();

categoryCards.forEach(card => {
  const images = JSON.parse(card.dataset.images || '[]');
  let index = 0;

  const image = card.querySelector('.carousel-image-button img');
  const count = card.querySelector('.slide-count');

  const render = () => {
    if (!images.length || !image) return;

    image.src = images[index];
    image.alt = `${card.dataset.title} design ${index + 1}`;

    if (count) {
      count.textContent =
        `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
    }
  };

  const move = direction => {
    if (!images.length) return;
    index = (index + direction + images.length) % images.length;
    render();
  };

  carousels.set(card, {
    images,
    getIndex: () => index,
    setIndex: value => {
      index = (value + images.length) % images.length;
      render();
    },
    move
  });

  render();
});

// Create the gallery view.
const projectsGrid = document.querySelector('.projects-grid');
let galleryView = null;

if (projectsGrid) {
  galleryView = document.createElement('section');
  galleryView.className = 'portfolio-gallery-view';
  galleryView.innerHTML = `
    <div class="gallery-toolbar">
      <button class="gallery-back" type="button">
        <span aria-hidden="true">←</span> BACK TO CATEGORIES
      </button>
      <div>
        <h3 class="gallery-heading"></h3>
        <p class="gallery-count"></p>
      </div>
    </div>
    <div class="gallery-image-grid"></div>
  `;

  projectsGrid.insertAdjacentElement('afterend', galleryView);
}

const galleryHeading = galleryView?.querySelector('.gallery-heading');
const galleryCount = galleryView?.querySelector('.gallery-count');
const galleryImageGrid = galleryView?.querySelector('.gallery-image-grid');
const galleryBack = galleryView?.querySelector('.gallery-back');

function openCategoryGallery(card) {
  const carousel = carousels.get(card);

  if (!carousel || !galleryView || !projectsGrid || !galleryImageGrid) return;

  const title = card.dataset.title || 'PORTFOLIO';
  const images = carousel.images;

  galleryHeading.textContent = title;
  galleryCount.textContent =
    `${images.length} PROJECT${images.length === 1 ? '' : 'S'}`;

  galleryImageGrid.replaceChildren();

  images.forEach((src, index) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'gallery-image-card';
    item.setAttribute('aria-label', `View ${title} image ${index + 1}`);

    const img = document.createElement('img');
    img.src = src;
    img.alt = `${title} design ${index + 1}`;
    img.loading = 'lazy';

    const label = document.createElement('span');
    label.className = 'gallery-image-label';
    label.textContent = `${title} ${index + 1}`;

    item.append(img, label);

    item.addEventListener('click', () => {
      openLightbox(card, index);
    });

    galleryImageGrid.appendChild(item);
  });

  projectsGrid.hidden = true;
  galleryView.classList.add('is-active');
  galleryView.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeCategoryGallery() {
  if (!galleryView || !projectsGrid) return;

  galleryView.classList.remove('is-active');
  projectsGrid.hidden = false;
  projectsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

galleryBack?.addEventListener('click', closeCategoryGallery);

// Clicking a category opens its gallery.
categoryCards.forEach(card => {
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  card.addEventListener('click', event => {
    if (event.target.closest('.carousel-arrow, .carousel-dot')) return;
    openCategoryGallery(card);
  });

  card.addEventListener('keydown', event => {
    if (event.target !== card) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openCategoryGallery(card);
    }
  });
});

// Full-size image viewer.
const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox?.querySelector('img');
const lightboxTitle = lightbox?.querySelector('.lightbox-title');
const lightboxCounter = lightbox?.querySelector('.lightbox-counter');

let activeCarousel = null;
let activeCard = null;

function renderLightbox() {
  if (!activeCarousel || !lightboxImage) return;

  const index = activeCarousel.getIndex();
  const images = activeCarousel.images;

  lightboxImage.src = images[index];
  lightboxImage.alt =
    `${activeCard?.dataset.title || 'Portfolio'} design ${index + 1}`;

  if (lightboxTitle) {
    lightboxTitle.textContent = activeCard?.dataset.title || 'Portfolio project';
  }

  if (lightboxCounter) {
    lightboxCounter.textContent =
      `${String(index + 1).padStart(2, '0')} / ${String(images.length).padStart(2, '0')}`;
  }
}

function openLightbox(card, index) {
  if (!lightbox || !lightboxImage) return;

  activeCard = card;
  activeCarousel = carousels.get(card);

  if (!activeCarousel) return;

  activeCarousel.setIndex(index);
  renderLightbox();

  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  lightbox.querySelector('.lightbox-close')?.focus();
}

function closeLightbox() {
  if (!lightbox) return;

  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');

  if (lightboxImage) lightboxImage.src = '';

  document.body.style.overflow = '';
  activeCarousel = null;
  activeCard = null;
}

function moveLightbox(direction) {
  if (!activeCarousel) return;

  activeCarousel.move(direction);
  renderLightbox();
}

lightbox?.querySelector('.lightbox-close')
  ?.addEventListener('click', closeLightbox);

lightbox?.querySelector('.lightbox-prev')
  ?.addEventListener('click', () => moveLightbox(-1));

lightbox?.querySelector('.lightbox-next')
  ?.addEventListener('click', () => moveLightbox(1));

lightbox?.addEventListener('click', event => {
  if (event.target === lightbox) closeLightbox();
});

// Keyboard navigation.
document.addEventListener('keydown', event => {
  if (lightbox?.classList.contains('open')) {
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') moveLightbox(-1);
    if (event.key === 'ArrowRight') moveLightbox(1);
    return;
  }

  if (
    event.key === 'Escape' &&
    galleryView?.classList.contains('is-active')
  ) {
    closeCategoryGallery();
  }
});

// Swipe navigation on mobile.
let touchStartX = 0;

lightbox?.addEventListener('touchstart', event => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });

lightbox?.addEventListener('touchend', event => {
  const delta = event.changedTouches[0].clientX - touchStartX;

  if (Math.abs(delta) < 45) return;

  moveLightbox(delta > 0 ? -1 : 1);
}, { passive: true });

// Automatic footer year.
const year = document.querySelector('#year');

if (year) {
  year.textContent = new Date().getFullYear();
}

// Active navigation section.
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      navLinks.forEach(link => {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === `#${entry.target.id}`
        );
      });
    });
  }, {
    rootMargin: '-35% 0px -55% 0px'
  });

  sections.forEach(section => observer.observe(section));
}
