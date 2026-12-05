(function () {
  'use strict';

  /* =========================================================================
     1. THEME TOGGLE (Light / Dark with localStorage)
     ========================================================================= */
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = html.classList.toggle('dark');
      try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
    });
  }

  /* =========================================================================
     2. SMART STICKY HEADER + MORE DROPDOWN + MOBILE DRAWER
     ========================================================================= */
  const header = document.getElementById('siteHeader');
  const navMoreBtn = document.getElementById('navMoreBtn');
  const navMoreMenu = document.getElementById('navMoreMenu');
  const navMoreLabel = document.getElementById('navMoreLabel');

  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (header) {
      if (y > 140 && y > lastY + 8) {
        header.classList.add('nav-hidden');
        if (navMoreMenu) {
          navMoreMenu.hidden = true;
          navMoreBtn && navMoreBtn.setAttribute('aria-expanded', 'false');
        }
      } else if (y < lastY - 6 || y < 80) {
        header.classList.remove('nav-hidden');
      }
    }
    lastY = y;
  }, { passive: true });

  if (navMoreBtn && navMoreMenu) {
    navMoreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = navMoreMenu.hidden;
      navMoreMenu.hidden = !willOpen;
      navMoreBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', (e) => {
      if (!navMoreMenu.hidden && !navMoreMenu.contains(e.target) && e.target !== navMoreBtn) {
        navMoreMenu.hidden = true;
        navMoreBtn.setAttribute('aria-expanded', 'false');
      }
    });
    navMoreMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navMoreMenu.hidden = true;
        navMoreBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Mobile slide-over drawer
  const menuOpen = document.getElementById('menuOpen');
  const menuClose = document.getElementById('menuClose');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuBackdrop = document.getElementById('menuBackdrop');

  function setDrawer(open) {
    if (!mobileMenu || !menuBackdrop) return;
    mobileMenu.classList.toggle('open', open);
    menuBackdrop.classList.toggle('open', open);
    menuOpen && menuOpen.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuOpen && menuOpen.addEventListener('click', () => setDrawer(true));
  menuClose && menuClose.addEventListener('click', () => setDrawer(false));
  menuBackdrop && menuBackdrop.addEventListener('click', () => setDrawer(false));
  mobileMenu && mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setDrawer(false));
  });

  /* =========================================================================
     3. ACTIVE SECTION SCROLLSPY (updates top nav + dynamic "More" label)
     ========================================================================= */
  const trackedIds = [
    'about-me', 'japan-exchange', 'education', 'experience', 'skills',
    'publications', 'research-focus', 'extracurricular', 'awards',
    'gallery', 'references', 'contact'
  ];
  const trackedSections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const primaryLinks = Array.from(document.querySelectorAll('.nav > a[data-sec]'));
  const moreLinks = Array.from(document.querySelectorAll('#navMoreMenu a[data-sec]'));
  const mobileLinks = Array.from(document.querySelectorAll('#mobileMenu a[data-sec]'));

  function setActiveSection(id) {
    let matchedMore = null;
    primaryLinks.forEach((a) => a.classList.toggle('active', a.dataset.sec === id));
    moreLinks.forEach((a) => {
      const hit = a.dataset.sec === id;
      a.classList.toggle('active', hit);
      if (hit) matchedMore = a.dataset.label || a.textContent.trim();
    });
    mobileLinks.forEach((a) => a.classList.toggle('active', a.dataset.sec === id));
    if (navMoreBtn && navMoreLabel) {
      navMoreBtn.classList.toggle('active', Boolean(matchedMore));
      navMoreLabel.textContent = matchedMore || 'More';
    }
  }

  if ('IntersectionObserver' in window && trackedSections.length) {
    const spy = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        setActiveSection(visible[0].target.id);
      }
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });
    trackedSections.forEach((sec) => spy.observe(sec));
  }

  /* =========================================================================
     4. COLLAPSIBLE SECTIONS (click on .sec-head or toggle button)
     ========================================================================= */
  document.querySelectorAll('.sec .sec-head').forEach((head) => {
    const sec = head.closest('.sec');
    if (!sec) return;
    const toggle = () => {
      const collapsed = sec.classList.toggle('collapsed');
      head.setAttribute('aria-expanded', String(!collapsed));
    };
    head.addEventListener('click', (e) => {
      if (e.target.closest('.sec-tools') && !e.target.closest('.sec-toggle')) return;
      toggle();
    });
    head.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  /* =========================================================================
     5. ANIMATED METRICS COUNT-UP
     ========================================================================= */
  const metricNums = document.querySelectorAll('#metrics b[data-count]');
  if ('IntersectionObserver' in window && metricNums.length) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        if (reducedMotion || Number.isNaN(target)) {
          el.textContent = target.toFixed(decimals) + suffix;
          obs.unobserve(el);
          return;
        }
        const dur = 950;
        const start = performance.now();
        function step(now) {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = (target * eased).toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = target.toFixed(decimals) + suffix;
        }
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.35 });
    metricNums.forEach((n) => mObs.observe(n));
  }

  /* =========================================================================
     6. JAPAN EXCHANGE SPOTLIGHT (Thumbs + 7-Day Interactive Tabs)
     ========================================================================= */
  const japanMainImg = document.getElementById('japanMainImg');
  const japanMainCaption = document.getElementById('japanMainCaption');
  const japanSpotlightMain = document.getElementById('japanSpotlightMain');
  const japanThumbs = Array.from(document.querySelectorAll('.japan-thumb'));

  let currentJapanSrc = japanMainImg ? japanMainImg.getAttribute('src') : '';
  let currentJapanCap = 'Official Group • University of Yamanashi, Japan';

  japanThumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      japanThumbs.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentJapanSrc = btn.dataset.src;
      currentJapanCap = btn.dataset.cap;
      if (japanMainImg) {
        japanMainImg.src = currentJapanSrc;
        japanMainImg.alt = currentJapanCap;
      }
      if (japanMainCaption) {
        japanMainCaption.innerHTML = '<i class="fa-solid fa-expand"></i> ' + currentJapanCap;
      }
    });
  });

  if (japanSpotlightMain) {
    const openJapanMain = () => {
      const items = japanThumbs.map((b) => ({
        src: b.dataset.src,
        title: b.dataset.cap,
        desc: 'Sakura Science Exchange Program, University of Yamanashi, Japan (26 Oct to 1 Nov 2025)'
      }));
      const idx = Math.max(0, items.findIndex((x) => x.src === currentJapanSrc));
      openLightbox(items, idx);
    };
    japanSpotlightMain.addEventListener('click', openJapanMain);
    japanSpotlightMain.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openJapanMain(); }
    });
  }

  // 7-Day Tabs
  const dayTabs = Array.from(document.querySelectorAll('.day-tab'));
  const dayPanels = Array.from(document.querySelectorAll('.day-panel'));
  dayTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.day;
      dayTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      dayPanels.forEach((p) => {
        p.classList.toggle('active', p.id === 'panel-' + key);
      });
    });
  });

  // Day photo cards open lightbox within their day's set
  document.querySelectorAll('.day-panel').forEach((panel) => {
    const cards = Array.from(panel.querySelectorAll('.day-photo-card'));
    const items = cards.map((c) => ({
      src: c.dataset.lbSrc,
      title: c.dataset.lbTitle,
      desc: c.dataset.lbDesc
    }));
    cards.forEach((card, idx) => {
      card.addEventListener('click', () => openLightbox(items, idx));
    });
  });

  /* =========================================================================
     7. PUBLICATIONS SEARCH, FILTERS & EXPAND TOGGLE
     ========================================================================= */
  const pubSec = document.getElementById('publications');
  const pubSearch = document.getElementById('pubSearch');
  const pubFilterBtns = Array.from(document.querySelectorAll('#pubFilters .fbtn'));
  const pubCards = Array.from(document.querySelectorAll('#pubList .pub'));
  const pubEmpty = document.getElementById('pubEmpty');
  const pubMoreWrap = document.getElementById('pubMoreWrap');
  const pubMoreBtn = document.getElementById('pubMoreBtn');

  let activePubFilter = 'all';
  let pubExpanded = false;

  function updatePublications() {
    const q = (pubSearch ? pubSearch.value : '').trim().toLowerCase();
    const isFiltering = activePubFilter !== 'all' || q.length > 0;
    let visibleCount = 0;

    pubCards.forEach((card) => {
      const status = card.dataset.status || '';
      const role = card.dataset.role || '';
      const text = card.textContent.toLowerCase();

      let matchFilter = true;
      if (activePubFilter === 'published') matchFilter = status === 'published';
      else if (activePubFilter === 'accepted') matchFilter = status === 'accepted';
      else if (activePubFilter === 'submitted') matchFilter = status === 'submitted';
      else if (activePubFilter === 'first') matchFilter = role === 'first';

      const matchQuery = !q || text.includes(q);
      const match = matchFilter && matchQuery;

      if (!match) {
        card.hidden = true;
      } else {
        visibleCount++;
        const isExtra = card.classList.contains('xtra');
        card.hidden = isExtra && !pubExpanded && !isFiltering;
      }
    });

    if (pubSec) pubSec.classList.toggle('open', pubExpanded || isFiltering);
    if (pubEmpty) pubEmpty.hidden = visibleCount > 0;
    if (pubMoreWrap) pubMoreWrap.hidden = isFiltering || visibleCount === 0;
    if (pubMoreBtn) {
      pubMoreBtn.textContent = pubExpanded ? 'Show fewer manuscripts' : 'View all 10 manuscripts';
    }
  }

  pubFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePubFilter = btn.dataset.filter;
      pubFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      updatePublications();
    });
  });
  pubSearch && pubSearch.addEventListener('input', updatePublications);
  pubMoreBtn && pubMoreBtn.addEventListener('click', () => {
    pubExpanded = !pubExpanded;
    updatePublications();
  });

  /* =========================================================================
     8. RECENT UPDATES SEAMLESS TICKER
     ========================================================================= */
  const newsTrack = document.getElementById('newsTrack');
  if (newsTrack && newsTrack.children.length === 1) {
    const clone = newsTrack.children[0].cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    newsTrack.appendChild(clone);
  }

  /* =========================================================================
     9. CERTIFICATIONS FILTER, "MORE" TEXT EXPANDER & CREDENTIAL MODAL
     ========================================================================= */
  const certSec = document.getElementById('awards');
  const certFilterBtns = Array.from(document.querySelectorAll('#certFilters .fbtn'));
  const certCards = Array.from(document.querySelectorAll('#certGrid .aw'));
  const certMoreWrap = document.getElementById('certMoreWrap');
  const certMoreBtn = document.getElementById('certMoreBtn');

  let activeCertFilter = 'all';
  let certExpanded = false;

  function updateCerts() {
    const isFiltering = activeCertFilter !== 'all';
    certCards.forEach((card) => {
      const match = activeCertFilter === 'all' || card.dataset.cat === activeCertFilter;
      if (!match) {
        card.hidden = true;
      } else {
        const isExtra = card.classList.contains('xtra');
        card.hidden = isExtra && !certExpanded && !isFiltering;
      }
    });
    if (certSec) certSec.classList.toggle('open', certExpanded || isFiltering);
    if (certMoreWrap) certMoreWrap.hidden = isFiltering;
    if (certMoreBtn) {
      certMoreBtn.textContent = certExpanded ? 'Show fewer credentials' : 'See all 10 credentials';
    }
  }

  certFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCertFilter = btn.dataset.cfilter;
      certFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      updateCerts();
    });
  });
  certMoreBtn && certMoreBtn.addEventListener('click', () => {
    certExpanded = !certExpanded;
    updateCerts();
  });

  // Inline "more / less" description toggle on award cards
  document.querySelectorAll('.aw-more').forEach((btn) => {
    btn.addEventListener('click', () => {
      const desc = btn.previousElementSibling;
      if (!desc) return;
      const isClamped = desc.classList.toggle('clamp');
      btn.textContent = isClamped ? 'more' : 'less';
    });
  });

  // Any button with data-cert-img opens the Credential Viewer Lightbox
  document.querySelectorAll('[data-cert-img]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox([{
        src: btn.dataset.certImg,
        title: btn.dataset.certTitle || 'Credential',
        desc: btn.dataset.certDesc || '',
        pdf: btn.dataset.certPdf || ''
      }], 0);
    });
  });

  /* =========================================================================
     10. GALLERY MARQUEE (22 Japan Exchange & Press Photos + Filters)
     ========================================================================= */
  const galleryItems = [
    { src: 'assets/images/sakura_official_group.jpg', cat: 'ideathon', badge: 'Japan Exchange', title: 'Official Sakura Science Delegation', desc: 'University of Yamanashi official group portrait during the Sakura Science Exchange Program.' },
    { src: 'assets/images/sakura_PUST_team.jpg', cat: 'ideathon', badge: 'PUST Team', title: 'PUST Team at University of Yamanashi', desc: 'Representing Pabna University of Science and Technology in Yamanashi, Japan.' },
    { src: 'assets/images/day4_presentation.jpg', cat: 'ideathon', badge: 'Ideathon Pitch', title: 'AI for Agriculture Research Pitch', desc: 'Presenting AI Powered Rice Nutrient Deficiency Detection, which was later published at IEEE PECCII 2026.' },
    { src: 'assets/images/day4_ideathon.jpg', cat: 'ideathon', badge: 'Ideathon', title: 'Sakura Science Ideathon Workshop', desc: 'Collaborative problem framing and technical discussion during Day 4 Ideathon.' },
    { src: 'assets/images/day2_ai_session.jpg', cat: 'labs', badge: 'AI Session', title: 'Python & Agricultural Data Analytics', desc: 'Day 2 technical training on AI and agricultural data modeling at University of Yamanashi.' },
    { src: 'assets/images/day2_deep_learning.jpg', cat: 'labs', badge: 'Deep Learning', title: 'Deep Learning Seminar in Japan', desc: 'Machine learning and deep learning architecture lecture at University of Yamanashi.' },
    { src: 'assets/images/day3_ai_agriculture.jpg', cat: 'labs', badge: 'Smart Ag Lab', title: 'AI for Smart Agriculture Lab', desc: 'Research discussion on precision agriculture and computer vision pipelines.' },
    { src: 'assets/images/day3_agri_robotics.jpg', cat: 'labs', badge: 'Robotics Lab', title: 'Agricultural Robotics & Grape Cultivation', desc: 'Exploring automated grape cultivation and robotic sensing systems in Yamanashi.' },
    { src: 'assets/images/day3_underwater_lab.jpg', cat: 'labs', badge: 'Comm Lab', title: 'Underwater Communication Laboratory', desc: 'Laboratory demonstration of specialized underwater signal communication research.' },
    { src: 'assets/images/day3_communication_lab.jpg', cat: 'labs', badge: 'Comm Lab', title: 'Communication Lab Technical Session', desc: 'Technical briefing and research presentation inside a University of Yamanashi lab.' },
    { src: 'assets/images/day3_3d_animation.jpg', cat: 'labs', badge: '3D Media Lab', title: '3D Animation Project Session', desc: 'Hands on exposure to 3D visualization and digital media engineering.' },
    { src: 'assets/images/day_1_recieved_by_professors.jpg', cat: 'ideathon', badge: 'Welcome', title: 'Welcomed by Yamanashi Professors', desc: 'Warm academic reception by host faculty upon arrival in Japan.' },
    { src: 'assets/images/day_1_plane.jpg', cat: 'culture', badge: 'Journey', title: 'Flight to Japan', desc: 'Beginning the seven day international academic exchange journey.' },
    { src: 'assets/images/day5_fuji_group.jpg', cat: 'culture', badge: 'Mount Fuji', title: 'Sakura Delegation at Mount Fuji', desc: 'Group visit to Mount Fuji in Yamanashi Prefecture.' },
    { src: 'assets/images/day5_fuji_personal.jpg', cat: 'culture', badge: 'Mount Fuji', title: 'At Mount Fuji, Japan', desc: 'A memorable moment at Mount Fuji during the Sakura Science Exchange.' },
    { src: 'assets/images/day6_science_museum.jpg', cat: 'culture', badge: 'Tokyo', title: 'Science Museum, Tokyo', desc: 'Exploring scientific innovation exhibits in Tokyo.' },
    { src: 'assets/images/day6_kaminarimon.jpg', cat: 'culture', badge: 'Asakusa', title: 'Kaminarimon Gate, Sensō-ji', desc: 'Cultural visit to Kaminarimon Gate in historic Asakusa, Tokyo.' },
    { src: 'assets/images/day6_sensoji.jpg', cat: 'culture', badge: 'Tokyo Culture', title: 'Sensō-ji Temple Precinct', desc: 'Experiencing Japanese heritage at Sensō-ji Temple.' },
    { src: 'assets/images/day6_tokyo_museum.jpg', cat: 'culture', badge: 'Museum', title: 'Tokyo National Museum', desc: 'Visit to the Tokyo National Museum during Day 6 cultural exchange.' },
    { src: 'assets/images/The_daily_campus.jpg', cat: 'press', badge: 'National Press', title: 'Featured in The Daily Campus', desc: 'Media coverage of PUST students selected for the Sakura Science Exchange Program.' },
    { src: 'assets/images/kaler_kantha.jpg', cat: 'press', badge: 'National Press', title: 'Featured in Kaler Kantha', desc: 'National newspaper coverage highlighting the Japan academic delegation.' },
    { src: 'assets/images/amar_desh.jpg', cat: 'press', badge: 'National Press', title: 'Featured in Amar Desh', desc: 'Press feature on PUST students attending the University of Yamanashi exchange.' }
  ];

  const galTrack = document.getElementById('galTrack');
  const galFilterBtns = Array.from(document.querySelectorAll('#galFilters .fbtn'));

  function buildGalleryRow(items) {
    const row = document.createElement('div');
    row.className = 'gal-row';
    items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shot';
      btn.innerHTML =
        '<div class="shot-img">' +
          '<img src="' + item.src + '" alt="' + item.title + '" decoding="async" />' +
          '<span class="shot-ov"><i class="fa-solid fa-expand"></i> View photo</span>' +
        '</div>' +
        '<div class="shot-b">' +
          '<div class="shot-tags"><span class="chip">' + item.badge + '</span></div>' +
          '<h4>' + item.title + '</h4>' +
          '<p>' + item.desc + '</p>' +
        '</div>';
      btn.addEventListener('click', () => openLightbox(items, idx));
      row.appendChild(btn);
    });
    return row;
  }

  function renderGallery(filterKey) {
    if (!galTrack) return;
    const filtered = filterKey === 'all'
      ? galleryItems
      : galleryItems.filter((item) => item.cat === filterKey);

    galTrack.innerHTML = '';
    const dur = Math.max(24, filtered.length * 3.6);
    galTrack.style.setProperty('--dur', dur + 's');

    // Two identical rows create a seamless -50% horizontal marquee loop
    galTrack.appendChild(buildGalleryRow(filtered));
    const cloneRow = buildGalleryRow(filtered);
    cloneRow.setAttribute('aria-hidden', 'true');
    galTrack.appendChild(cloneRow);
  }

  galFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      galFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderGallery(btn.dataset.gfilter);
    });
  });
  renderGallery('all');

  /* =========================================================================
     11. FULLSCREEN LIGHTBOX & CREDENTIAL VIEWER
     ========================================================================= */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbPdfLink = document.getElementById('lbPdfLink');
  const lbCount = document.getElementById('lbCount');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');

  let lbItems = [];
  let lbIdx = 0;

  function renderLightboxItem() {
    const item = lbItems[lbIdx];
    if (!item || !lbImg) return;
    lbImg.src = item.src;
    lbImg.alt = item.title || 'Preview';
    lbTitle.textContent = item.title || '';
    lbDesc.textContent = item.desc || '';
    if (lbPdfLink) {
      if (item.pdf) {
        lbPdfLink.href = item.pdf;
        lbPdfLink.hidden = false;
      } else {
        lbPdfLink.hidden = true;
      }
    }
    const multi = lbItems.length > 1;
    if (lbPrev) lbPrev.hidden = !multi;
    if (lbNext) lbNext.hidden = !multi;
    if (lbCount) {
      lbCount.hidden = !multi;
      lbCount.textContent = (lbIdx + 1) + ' / ' + lbItems.length;
    }
  }

  function openLightbox(items, startIndex) {
    if (!lb || !items || !items.length) return;
    lbItems = items;
    lbIdx = startIndex || 0;
    renderLightboxItem();
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose && lbClose.focus();
  }

  function closeLightbox() {
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = '';
  }

  lbClose && lbClose.addEventListener('click', closeLightbox);
  lbPrev && lbPrev.addEventListener('click', () => {
    lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length;
    renderLightboxItem();
  });
  lbNext && lbNext.addEventListener('click', () => {
    lbIdx = (lbIdx + 1) % lbItems.length;
    renderLightboxItem();
  });
  lb && lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (lb && !lb.hidden) {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft' && lbItems.length > 1) {
        lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length;
        renderLightboxItem();
      } else if (e.key === 'ArrowRight' && lbItems.length > 1) {
        lbIdx = (lbIdx + 1) % lbItems.length;
        renderLightboxItem();
      }
    } else if (e.key === 'Escape' && mobileMenu && mobileMenu.classList.contains('open')) {
      setDrawer(false);
    }
  });

  /* =========================================================================
     12. CONTACT FORM (Static GitHub Pages Friendly Mailto + Feedback)
     ========================================================================= */
  const contactForm = document.getElementById('contactForm');
  const cfStatus = document.getElementById('cfStatus');

  if (contactForm && cfStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('cfName').value || '').trim();
      const email = (document.getElementById('cfEmail').value || '').trim();
      const message = (document.getElementById('cfMessage').value || '').trim();

      if (!name || !email || !message) {
        cfStatus.className = 'cf-msg cf-err';
        cfStatus.textContent = 'Please fill in your name, email, and message.';
        cfStatus.hidden = false;
        return;
      }

      const subject = encodeURIComponent('Portfolio Inquiry from ' + name);
      const body = encodeURIComponent('From: ' + name + ' (' + email + ')\n\n' + message);
      window.location.href = 'mailto:chandramanob442@gmail.com?subject=' + subject + '&body=' + body;

      cfStatus.className = 'cf-msg cf-ok';
      cfStatus.textContent = 'Opening your email app addressed to chandramanob442@gmail.com.';
      cfStatus.hidden = false;
      contactForm.reset();
    });
  }
})();
