/**
 * ============================================================
 *  3D Artist Portfolio — Main Script
 *  Sections:
 *  1.  Custom Cursor (Pointer-fine + Reduced-motion aware)
 *  2.  Navigation Toggle (Mobile)
 *  3.  Scrollspy (Native scroll-target-group + IO fallback)
 *  4.  Back to Top Button (IntersectionObserver)
 *  5.  Footer Year
 *  6.  Reveal on Scroll (IntersectionObserver)
 *  7.  Stat Counter Animation
 *  8.  Skills Pills
 *  9.  Gallery Grid
 * 10.  Lightbox (Native <dialog> + closedby fallback)
 * ============================================================
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ============================================================
     1. CUSTOM CURSOR
  ============================================================ */
  const cursor     = document.getElementById('cursor');
  const cursorRing = document.getElementById('cursorRing');

  if (cursor && cursorRing && hasFinePointer && !prefersReducedMotion) {
    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;

    function animateRing() {
      ringX += (targetX - ringX) * 0.14;
      ringY += (targetY - ringY) * 0.14;
      cursorRing.style.setProperty('--rx', `${ringX}px`);
      cursorRing.style.setProperty('--ry', `${ringY}px`);

      if (Math.abs(targetX - ringX) > 0.2 || Math.abs(targetY - ringY) > 0.2) {
        rafId = requestAnimationFrame(animateRing);
      } else {
        rafId = 0;
      }
    }

    document.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        cursor.style.setProperty('--cx', `${targetX}px`);
        cursor.style.setProperty('--cy', `${targetY}px`);
        if (!rafId) rafId = requestAnimationFrame(animateRing);
      },
      { passive: true }
    );
  }


  /* ============================================================
     2. NAVIGATION TOGGLE (MOBILE)
  ============================================================ */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  const mobileMq  = window.matchMedia('(max-width: 768px)');

  function syncNavInert() {
    if (!navLinks) return;
    const isMobile = mobileMq.matches;
    const isOpen   = navLinks.classList.contains('active');
    navLinks.inert = isMobile && !isOpen;
  }

  function setMenuOpen(open) {
    if (!navLinks || !navToggle) return;
    navLinks.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    syncNavInert();
  }

  if (navToggle && navLinks) {
    syncNavInert();
    mobileMq.addEventListener('change', () => {
      if (!mobileMq.matches) setMenuOpen(false);
      else syncNavInert();
    });

    navToggle.addEventListener('click', () => {
      setMenuOpen(!navLinks.classList.contains('active'));
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (
        navLinks.classList.contains('active') &&
        !navLinks.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('active')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }


  /* ============================================================
     3. SCROLLSPY (Native scroll-target-group + IO fallback)
  ============================================================ */
  const sections   = document.querySelectorAll('main section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');

  if (CSS.supports('scroll-target-group: auto')) {
    const syncAriaCurrent = () => {
      const currentLink = document.querySelector('.nav-links a:target-current');
      navLinkEls.forEach((link) => {
        link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
      });
    };
    syncAriaCurrent();
    document.addEventListener('scrollend', syncAriaCurrent, { passive: true });
  } else if (sections.length && navLinkEls.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinkEls.forEach((link) => {
              const isActive = link.getAttribute('href') === `#${id}`;
              link.classList.toggle('active', isActive);
              link.setAttribute('aria-current', String(isActive));
            });
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }


  /* ============================================================
     4. BACK TO TOP BUTTON
  ============================================================ */
  const backTop     = document.getElementById('backTop');
  const homeSection = document.getElementById('home');

  if (backTop && homeSection) {
    const backTopObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          backTop.classList.toggle('visible', !entry.isIntersecting);
        });
      },
      { threshold: 0.4 }
    );
    backTopObserver.observe(homeSection);
  }


  /* ============================================================
     5. FOOTER YEAR
  ============================================================ */
  const yrEl = document.getElementById('yr');
  if (yrEl) yrEl.textContent = String(new Date().getFullYear());


  /* ============================================================
     6. REVEAL ON SCROLL
  ============================================================ */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }


  /* ============================================================
     7. STAT COUNTER ANIMATION
  ============================================================ */
  function animateCounter(el, target) {
    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 2000;
    let startTime  = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      el.textContent = String(Math.ceil(progress * target));
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  const counterEls = document.querySelectorAll('.stat-num[data-target]');
  if (prefersReducedMotion) {
    counterEls.forEach((el) => {
      el.textContent = el.dataset.target;
    });
  } else {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = Number(entry.target.dataset.target);
            animateCounter(entry.target, target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }


  /* ============================================================
     8. SKILLS PILLS
  ============================================================ */
  const SKILLS = [
    { icon: 'view_in_ar',      label: '3D Modeling'     },
    { icon: 'image',           label: '3D Rendering'    },
    { icon: 'palette',         label: 'Texturing'       },
    { icon: 'home',            label: 'Architectural'   },
    { icon: 'architecture',    label: 'SketchUp 3D'     },
    { icon: 'design_services', label: 'Product Design'  },
    { icon: 'light_mode',      label: 'Lighting'        },
    { icon: 'view_quilt',      label: '3ds Max & V-Ray' },
    { icon: 'drafts',          label: 'AutoCAD'         },
    { icon: 'photo_camera',    label: 'Photoshop'       },
    { icon: 'code',            label: 'Programming'     },
    { icon: 'weekend',         label: 'Interior Design' },
    { icon: 'celebration',     label: 'Event & Theming' },
    { icon: 'movie',           label: 'Video Editing'   },
  ];

  const pillsContainer = document.getElementById('skillsPills');

  if (pillsContainer) {
    const pillNodes = SKILLS.map(({ icon, label }) => {
      const li = document.createElement('li');
      li.className = 'skill-pill';

      const iconSpan = document.createElement('span');
      iconSpan.className = 'material-icons';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = icon;

      li.append(iconSpan, document.createTextNode(label));
      return li;
    });

    pillsContainer.replaceChildren(...pillNodes);
  }


  /* ============================================================
     9. GALLERY GRID
  ============================================================ */
  const TOTAL_IMAGES = 50;
  const galleryGrid  = document.getElementById('galleryGrid');
  const imagePaths   = [];

  if (galleryGrid) {
    const galleryItems = [];

    for (let i = 1; i <= TOTAL_IMAGES; i++) {
      const src = `./assets/${i}.webp`;
      imagePaths.push(src);

      const displayNum = String(i).padStart(3, '0');

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gallery-item';
      btn.dataset.index = String(i - 1);
      btn.setAttribute('aria-label', `Open 3D render ${displayNum}`);

      const img = document.createElement('img');
      img.src = src;
      img.alt = `3D Render ${displayNum}`;
      img.width = 400;
      img.height = 300;
      img.loading = 'lazy';
      img.decoding = 'async';

      const overlay = document.createElement('span');
      overlay.className = 'gi-overlay';
      overlay.setAttribute('aria-hidden', 'true');

      const numSpan = document.createElement('span');
      numSpan.className = 'gi-num';
      numSpan.textContent = displayNum;

      overlay.appendChild(numSpan);
      btn.append(img, overlay);
      li.appendChild(btn);
      galleryItems.push(li);
    }

    galleryGrid.replaceChildren(...galleryItems);
  }


  /* ============================================================
     10. LIGHTBOX (Native <dialog>)
  ============================================================ */
  let currentIndex = 0;

  const lightbox  = document.getElementById('lightbox');
  const lbImg     = document.getElementById('lbImg');
  const lbCounter = document.getElementById('lbCounter');
  const lbClose   = document.getElementById('lbClose');
  const lbPrev    = document.getElementById('lbPrev');
  const lbNext    = document.getElementById('lbNext');

  function updateLightboxImage(index) {
    currentIndex = ((index % TOTAL_IMAGES) + TOTAL_IMAGES) % TOTAL_IMAGES;
    const displayNum = String(currentIndex + 1).padStart(3, '0');
    lbImg.src = imagePaths[currentIndex];
    lbImg.alt = `3D Render ${displayNum}`;
    if (lbCounter) {
      lbCounter.textContent = `${displayNum} / ${String(TOTAL_IMAGES).padStart(3, '0')}`;
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    updateLightboxImage(index);
    if (!lightbox.open) {
      lightbox.showModal();
    }
    lbClose?.focus();
  }

  function prevImage() { updateLightboxImage(currentIndex - 1); }
  function nextImage() { updateLightboxImage(currentIndex + 1); }

  if (galleryGrid) {
    galleryGrid.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (item) openLightbox(Number(item.dataset.index));
    });
  }

  if (lightbox) {
    lbClose?.addEventListener('click', () => lightbox.close());
    lbPrev?.addEventListener('click',  prevImage);
    lbNext?.addEventListener('click',  nextImage);

    // Fallback for browsers without <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = lightbox.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightbox.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      lightbox.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e)) lightbox.close();
      });
    }

    // Arrow key navigation while modal dialog is open (Esc is handled natively)
    lightbox.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevImage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextImage();
      }
    });
  }

})();
