
document.addEventListener("DOMContentLoaded", () => {


  /* SHOW NAVIGATION ONLY AFTER LEAVING THE HOME HERO */
  const updateScrollNavigation = () => {
    document.body.classList.toggle("nav-visible", window.scrollY > 70);
  };
  updateScrollNavigation();
  window.addEventListener("scroll", updateScrollNavigation, { passive: true });

  /* FOOTER YEAR */
  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  /* MOBILE NAVIGATION */
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const navItems = document.querySelectorAll(".nav-links a");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
    });

    navItems.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });

    document.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      }
    });
  }

  /* PORTFOLIO CATEGORY / FULL GALLERY VIEW */
  const portfolioSection = document.querySelector("#projects");
  const portfolioGroups = document.querySelectorAll(".portfolio-group");
  const portfolioBackButton = document.querySelector(".portfolio-back-button");
  const portfolioViewTitle = document.querySelector(".portfolio-view-title");
  const portfolioViewDescription = document.querySelector(".portfolio-view-description");

  function showCategoryView(group) {
    portfolioGroups.forEach((item) => {
      item.classList.toggle("is-selected", item === group);
      item.classList.remove("is-open");
    });
    const title = group.querySelector(".portfolio-cover-title")?.textContent?.trim() || "PORTFOLIO";
    portfolioSection?.classList.add("portfolio-category-view");
    if (portfolioViewTitle) portfolioViewTitle.innerHTML = `${title}<span>.</span>`;
    if (portfolioViewDescription) portfolioViewDescription.hidden = true;
    if (portfolioBackButton) portfolioBackButton.hidden = false;
    portfolioSection?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showPortfolioCategories() {
    portfolioSection?.classList.remove("portfolio-category-view");
    portfolioGroups.forEach((group) => group.classList.remove("is-selected", "is-open"));
    if (portfolioViewTitle) portfolioViewTitle.innerHTML = 'PORTFOLIO<span>.</span>';
    if (portfolioViewDescription) portfolioViewDescription.hidden = false;
    if (portfolioBackButton) portfolioBackButton.hidden = true;
    portfolioSection?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  portfolioGroups.forEach((group) => {
    const cover = group.querySelector(".portfolio-category-cover");
    cover?.addEventListener("click", () => showCategoryView(group));
  });
  portfolioBackButton?.addEventListener("click", showPortfolioCategories);

  /* PORTFOLIO LIGHTBOX */
  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  const lightboxTitle = lightbox?.querySelector(".lightbox-title");
  const lightboxCounter = lightbox?.querySelector(".lightbox-counter");

  const closeButton = document.querySelector(".lightbox-close");
  const prevButton = document.querySelector(".lightbox-prev");
  const nextButton = document.querySelector(".lightbox-next");

  let currentImages = [];
  let currentIndex = 0;
  let lastFocusedElement = null;

  function getGroupImages(button) {
    const group = button.closest(".portfolio-group");

    if (!group) return [];

    return Array.from(
      group.querySelectorAll(".portfolio-image")
    ).map((item) => {
      const image = item.querySelector("img");

      return {
        src: image?.currentSrc || image?.src,
        alt: image?.alt || "",
        title: item.dataset.title || "PORTFOLIO"
      };
    }).filter((item) => item.src);
  }

  function showImage(index) {
    if (!currentImages.length || !lightboxImage) return;

    currentIndex =
      (index + currentImages.length) % currentImages.length;

    const selectedImage = currentImages[currentIndex];

    lightboxImage.src = selectedImage.src;
    lightboxImage.alt = selectedImage.alt;

    if (lightboxTitle) {
      lightboxTitle.textContent = selectedImage.title;
    }

    if (lightboxCounter) {
      lightboxCounter.textContent =
        `${currentIndex + 1} / ${currentImages.length}`;
    }
  }

  function openLightbox(button) {
    if (!lightbox) return;

    currentImages = getGroupImages(button);

    const clickedIndex = Number(button.dataset.index);

    currentIndex = Number.isInteger(clickedIndex)
      ? clickedIndex
      : 0;

    lastFocusedElement = button;

    showImage(currentIndex);

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.classList.add("lightbox-open");

    closeButton?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;

    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");

    document.body.classList.remove("lightbox-open");

    if (lightboxImage) {
      lightboxImage.src = "";
    }

    lastFocusedElement?.focus();
  }

  function showNext() {
    showImage(currentIndex + 1);
  }

  function showPrevious() {
    showImage(currentIndex - 1);
  }

  portfolioGroups.forEach((group) => {
    const thumbnails = group.querySelectorAll(".portfolio-image");

    thumbnails.forEach((button) => {
      button.addEventListener("click", () => {
        openLightbox(button);
      });
    });
  });

  closeButton?.addEventListener("click", closeLightbox);
  nextButton?.addEventListener("click", showNext);
  prevButton?.addEventListener("click", showPrevious);

  /* CLOSE ON BACKGROUND CLICK */
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  /* KEYBOARD CONTROLS */
  document.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("open")) return;

    if (event.key === "Escape") {
      closeLightbox();
    }

    if (event.key === "ArrowRight") {
      showNext();
    }

    if (event.key === "ArrowLeft") {
      showPrevious();
    }
  });

  /* TOUCH SWIPE */
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox?.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  lightbox?.addEventListener("touchend", (event) => {
    touchEndX = event.changedTouches[0].screenX;

    const swipeDistance = touchEndX - touchStartX;

    if (Math.abs(swipeDistance) < 50) return;

    if (swipeDistance < 0) {
      showNext();
    } else {
      showPrevious();
    }
  }, { passive: true });

  /* ACTIVE NAVIGATION */
  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const activeId = entry.target.id;

          navItems.forEach((link) => {
            const isActive =
              link.getAttribute("href") === `#${activeId}`;

            link.classList.toggle("active", isActive);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });
  }

  /* IMAGE ERROR CHECK */
  document.querySelectorAll(".portfolio-image img").forEach((image) => {
    image.addEventListener("error", () => {
      console.warn("Portfolio image not found:", image.src);
    });
  });

});
