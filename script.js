
/* JOHN MERWIN ALVA — PORTFOLIO */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // MOBILE NAVIGATION
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  // AUTOMATIC FOOTER YEAR
  const yearElement = document.querySelector("#year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // PORTFOLIO IMAGE GROUPS
  const portfolioGroups = Array.from(
    document.querySelectorAll(".portfolio-group")
  );

  const galleryGroups = portfolioGroups
    .map((group) => ({
      element: group,
      images: Array.from(
        group.querySelectorAll(".portfolio-image")
      )
    }))
    .filter((group) => group.images.length > 0);

  // LIGHTBOX ELEMENTS
  const lightbox = document.querySelector(".lightbox");
  const lightboxImage = lightbox?.querySelector("img");
  const closeButton = lightbox?.querySelector(".lightbox-close");
  const prevButton = lightbox?.querySelector(".lightbox-prev");
  const nextButton = lightbox?.querySelector(".lightbox-next");
  const lightboxTitle = lightbox?.querySelector(".lightbox-title");
  const lightboxCounter = lightbox?.querySelector(".lightbox-counter");

  let currentGroupIndex = 0;
  let currentImageIndex = 0;

  // GET IMAGE SOURCE
  function getImageSource(button) {
    const image = button.querySelector("img");

    return image?.currentSrc || image?.src || "";
  }

  // GET CATEGORY NAME
  function getGroupTitle(group) {
    const heading = group.element.querySelector(
      ".portfolio-folder-title"
    );

    return heading?.textContent.trim() || "Portfolio";
  }

  // DISPLAY CURRENT IMAGE
  function showImage() {
    const group = galleryGroups[currentGroupIndex];

    if (!group || !lightbox || !lightboxImage) return;

    const button = group.images[currentImageIndex];
    const source = getImageSource(button);

    if (!source) return;

    const image = button.querySelector("img");

    lightboxImage.src = source;
    lightboxImage.alt = image?.alt || "Portfolio image";

    if (lightboxTitle) {
      lightboxTitle.textContent = getGroupTitle(group);
    }

    if (lightboxCounter) {
      lightboxCounter.textContent =
        `${currentImageIndex + 1} / ${group.images.length}`;
    }

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");

    document.body.classList.add("lightbox-open");
  }

  // OPEN LIGHTBOX
  function openLightbox(groupIndex, imageIndex) {
    currentGroupIndex = groupIndex;
    currentImageIndex = imageIndex;

    showImage();
  }

  // CLOSE LIGHTBOX
  function closeLightbox() {
    if (!lightbox) return;

    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");

    document.body.classList.remove("lightbox-open");

    if (lightboxImage) {
      lightboxImage.src = "";
    }
  }

  // PREVIOUS IMAGE
  function showPrevious() {
    const group = galleryGroups[currentGroupIndex];

    if (!group) return;

    currentImageIndex =
      (currentImageIndex - 1 + group.images.length) %
      group.images.length;

    showImage();
  }

  // NEXT IMAGE
  function showNext() {
    const group = galleryGroups[currentGroupIndex];

    if (!group) return;

    currentImageIndex =
      (currentImageIndex + 1) % group.images.length;

    showImage();
  }

  // CLICK PORTFOLIO THUMBNAIL
  galleryGroups.forEach((group, groupIndex) => {
    group.images.forEach((button, imageIndex) => {
      button.addEventListener("click", () => {
        openLightbox(groupIndex, imageIndex);
      });
    });
  });

  // LIGHTBOX BUTTON CONTROLS
  closeButton?.addEventListener("click", closeLightbox);
  prevButton?.addEventListener("click", showPrevious);
  nextButton?.addEventListener("click", showNext);

  // CLOSE WHEN CLICKING OUTSIDE THE IMAGE
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  // KEYBOARD CONTROLS
  document.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("open")) return;

    if (event.key === "Escape") {
      closeLightbox();
    }

    if (event.key === "ArrowLeft") {
      showPrevious();
    }

    if (event.key === "ArrowRight") {
      showNext();
    }
  });

  // MOBILE SWIPE CONTROLS
  let touchStartX = 0;

  lightbox?.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.changedTouches[0].screenX;
    },
    { passive: true }
  );

  lightbox?.addEventListener(
    "touchend",
    (event) => {
      const touchEndX = event.changedTouches[0].screenX;
      const swipeDistance = touchEndX - touchStartX;

      if (Math.abs(swipeDistance) < 50) return;

      if (swipeDistance > 0) {
        showPrevious();
      } else {
        showNext();
      }
    },
    { passive: true }
  );

  // ACTIVE NAVIGATION LINK
  const sections = document.querySelectorAll("main section[id]");
  const navigationLinks = document.querySelectorAll(".nav-links a");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navigationLinks.forEach((link) => {
            const isActive =
              link.getAttribute("href") === `#${entry.target.id}`;

            link.classList.toggle("active", isActive);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach((section) => {
      observer.observe(section);
    });
  }

  // REPORT MISSING PORTFOLIO IMAGES
  document.querySelectorAll(".portfolio-image img").forEach((image) => {
    image.addEventListener("error", () => {
      console.error("Portfolio image not found:", image.src);
    });
  });
});
