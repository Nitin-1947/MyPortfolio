  // Mobile nav toggle
  // Theme toggle (light / dark)
  (function initTheme(){
    const root = document.documentElement;
    const themeBtn = document.getElementById('themeToggle');
    let saved = null;
    try { saved = localStorage.getItem('nr-theme'); } catch (e) {}
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const initial = saved || (prefersLight ? 'light' : 'dark');
    root.setAttribute('data-theme', initial);

    themeBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('nr-theme', next); } catch (e) {}
    });
  })();

  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', false);
    });
  });

  // Scrollspy for active nav link
  const sections = document.querySelectorAll('main section[id]');
  const navItems = document.querySelectorAll('.nav-links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (!link) return;
      if (entry.isIntersecting) {
        navItems.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
  sections.forEach(s => spy.observe(s));

  // Reveal-on-scroll
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0 });
  revealEls.forEach(el => revealObserver.observe(el));

  // Animate skill bars when visible
  const skillBars = document.querySelectorAll('.skill-fill');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.getAttribute('data-width') + '%';
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  skillBars.forEach(bar => skillObserver.observe(bar));

  // Certificate 3-up slider, category filters, auto-slide & interactive lightbox
  const certSection = document.getElementById('certificates');
  const certGrid = document.getElementById('certGrid');
  const certCards = Array.from(document.querySelectorAll('#certGrid .cert-card'));
  const filterBtns = Array.from(document.querySelectorAll('#certFilters .cert-filter'));
  const certCountEl = document.getElementById('certCount');
  const certPrevBtn = document.getElementById('certPrev');
  const certNextBtn = document.getElementById('certNext');
  const certAutoBtn = document.getElementById('certAuto');
  const certProgressBar = document.getElementById('certProgressBar');
  const certDotsEl = document.getElementById('certDots');

  const lightbox = document.getElementById('certLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrevBtn = document.getElementById('lightboxPrev');
  const lightboxNextBtn = document.getElementById('lightboxNext');
  const lightboxCaptionEl = document.getElementById('lightboxCaption');

  const certCatByNum = {
    CERT_01: 'cyber',
    CERT_02: 'ai',
    CERT_03: 'ai',
    CERT_04: 'cyber',
    CERT_05: 'cyber',
    CERT_06: 'cyber',
    CERT_07: 'net',
    CERT_08: 'ctf',
    CERT_09: 'ctf',
    CERT_10: 'net',
    CERT_11: 'net',
    CERT_12: 'net',
    CERT_13: 'cyber',
    CERT_14: 'net',
    CERT_15: 'net',
    CERT_16: 'cyber'
  };

  certCards.forEach(card => {
    const numEl = card.querySelector('.cert-num');
    const code = numEl ? numEl.textContent.trim() : '';
    card.dataset.cat = certCatByNum[code] || 'cyber';
  });

  filterBtns.forEach(btn => {
    const key = btn.dataset.filter;
    const count = key === 'all' ? certCards.length : certCards.filter(c => c.dataset.cat === key).length;
    if (!btn.querySelector('.cert-filter-count')) {
      const span = document.createElement('span');
      span.className = 'cert-filter-count';
      span.textContent = ` (${count})`;
      btn.appendChild(span);
    }
  });

  let activeFilter = 'all';
  let autoTimer = null;
  let isAutoPlaying = false;
  let dragMoved = false;
  let currentLightboxIndex = -1;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getVisibleCards() {
    return certCards.filter(card => !card.hidden);
  }

  function getStepSize() {
    const visible = getVisibleCards();
    if (!visible.length) return certGrid.clientWidth || 320;
    const styles = getComputedStyle(certGrid);
    const gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;
    return visible[0].getBoundingClientRect().width + gap;
  }

  function getPerView() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 980) return 2;
    return 3;
  }

  function ensureCardsRevealed() {
    certCards.forEach(card => {
      if (!card.hidden) card.classList.add('is-visible');
    });
  }

  function buildDots() {
    const visible = getVisibleCards();
    const perView = getPerView();
    const pageCount = Math.max(1, Math.ceil(visible.length / perView));
    certDotsEl.replaceChildren();
    for (let p = 0; p < pageCount; p++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'cert-dot' + (p === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Show certificate group ${p + 1} of ${pageCount}`);
      dot.addEventListener('click', () => {
        const targetIndex = Math.min(p * perView, Math.max(0, visible.length - perView));
        certGrid.scrollTo({ left: targetIndex * getStepSize(), behavior: reducedMotion ? 'auto' : 'smooth' });
      });
      certDotsEl.appendChild(dot);
    }
  }

  function updateSliderUI() {
    const visible = getVisibleCards();
    const total = visible.length;
    const perView = Math.min(getPerView(), total);
    const maxScroll = Math.max(0, certGrid.scrollWidth - certGrid.clientWidth);
    const step = getStepSize();
    const firstIndex = total ? Math.min(Math.max(0, Math.round(certGrid.scrollLeft / step)), Math.max(0, total - perView)) : 0;
    const lastIndex = total ? Math.min(total, firstIndex + perView) : 0;

    certCountEl.textContent = total ? `Showing ${firstIndex + 1}\u2013${lastIndex} of ${total}` : '0 certificates';

    const pct = maxScroll > 2 ? Math.min(100, Math.max(8, (certGrid.scrollLeft / maxScroll) * 100)) : 100;
    certProgressBar.style.width = pct + '%';

    certPrevBtn.disabled = certGrid.scrollLeft <= 4;
    certNextBtn.disabled = certGrid.scrollLeft >= maxScroll - 4 || maxScroll <= 2;

    const dots = Array.from(certDotsEl.querySelectorAll('.cert-dot'));
    const activePage = dots.length <= 1 ? 0 : Math.min(dots.length - 1, Math.round((certGrid.scrollLeft / Math.max(1, maxScroll)) * (dots.length - 1)));
    dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === activePage));
  }

  function slideBy(direction) {
    const maxScroll = Math.max(0, certGrid.scrollWidth - certGrid.clientWidth);
    const step = getStepSize();
    const behavior = reducedMotion ? 'auto' : 'smooth';
    if (direction > 0 && certGrid.scrollLeft >= maxScroll - 4) {
      certGrid.scrollTo({ left: 0, behavior });
      return;
    }
    if (direction < 0 && certGrid.scrollLeft <= 4) {
      certGrid.scrollTo({ left: maxScroll, behavior });
      return;
    }
    certGrid.scrollBy({ left: direction * step, behavior });
  }

  function applyFilter(filterKey) {
    activeFilter = filterKey;
    filterBtns.forEach(btn => {
      const match = btn.dataset.filter === filterKey;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    certCards.forEach(card => {
      const show = filterKey === 'all' || card.dataset.cat === filterKey;
      card.hidden = !show;
      if (show) card.classList.add('is-visible');
    });
    certGrid.scrollTo({ left: 0, behavior: 'auto' });
    buildDots();
    requestAnimationFrame(updateSliderUI);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  certPrevBtn.addEventListener('click', () => slideBy(-1));
  certNextBtn.addEventListener('click', () => slideBy(1));

  // Mouse drag-to-scroll without accidentally triggering certificate lightbox on drag
  let isPointerDown = false;
  let startX = 0;
  let startScrollLeft = 0;

  certGrid.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    isPointerDown = true;
    dragMoved = false;
    startX = e.clientX;
    startScrollLeft = certGrid.scrollLeft;
    certGrid.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) dragMoved = true;
    if (dragMoved) certGrid.scrollLeft = startScrollLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!isPointerDown) return;
    isPointerDown = false;
    certGrid.classList.remove('is-dragging');
    setTimeout(() => { dragMoved = false; }, 60);
  });

  // Subtle 3D tilt on certificate cards on desktop pointers
  if (!reducedMotion) {
    certCards.forEach(card => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || isPointerDown) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Auto-slide toggle (pauses on hover, focus, or open lightbox)
  function startAutoSlide() {
    if (reducedMotion || autoTimer) return;
    autoTimer = setInterval(() => {
      if (lightbox.classList.contains('open')) return;
      if (certGrid.matches(':hover') || certSection.contains(document.activeElement)) return;
      slideBy(1);
    }, 3500);
  }
  function stopAutoSlide() {
    if (!autoTimer) return;
    clearInterval(autoTimer);
    autoTimer = null;
  }
  function setAutoSlide(enable) {
    isAutoPlaying = Boolean(enable) && !reducedMotion;
    certAutoBtn.classList.toggle('is-on', isAutoPlaying);
    certAutoBtn.setAttribute('aria-pressed', String(isAutoPlaying));
    certAutoBtn.textContent = isAutoPlaying ? '\u275A\u275A Auto' : '\u25B6 Auto';
    if (isAutoPlaying) startAutoSlide();
    else stopAutoSlide();
  }
  certAutoBtn.addEventListener('click', () => setAutoSlide(!isAutoPlaying));

  certGrid.addEventListener('scroll', () => {
    ensureCardsRevealed();
    updateSliderUI();
  }, { passive: true });
  certGrid.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); slideBy(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); slideBy(-1); }
  });
  window.addEventListener('resize', () => {
    buildDots();
    updateSliderUI();
  });

  // Lightbox with prev/next navigation across currently filtered certificates
  function getLightboxThumbs() {
    return Array.from(document.querySelectorAll('#certGrid .cert-card:not([hidden]) .cert-thumb[data-full]'));
  }

  function isSafeImageSrc(src) {
    return typeof src === 'string' && /^data:image\/(webp|png|jpe?g);base64,[A-Za-z0-9+/=]+$/.test(src);
  }

  function renderLightboxAt(index) {
    const thumbs = getLightboxThumbs();
    if (!thumbs.length) return;
    currentLightboxIndex = (index + thumbs.length) % thumbs.length;
    const thumb = thumbs[currentLightboxIndex];
    const img = thumb.querySelector('img');
    const card = thumb.closest('.cert-card');
    const title = card?.querySelector('.cert-title')?.textContent.trim() || img?.alt || 'Certificate';
    const issuer = card?.querySelector('.cert-issuer')?.textContent.trim() || '';
    const fullSrc = thumb.getAttribute('data-full');
    if (!isSafeImageSrc(fullSrc)) return;

    lightboxImg.src = fullSrc;
    lightboxImg.alt = img ? img.alt : title;

    const countSpan = document.createElement('span');
    countSpan.textContent = `${currentLightboxIndex + 1} / ${thumbs.length}`;
    const titleStrong = document.createElement('strong');
    titleStrong.textContent = title;
    const nodes = [
      countSpan,
      document.createTextNode(' \u00B7 '),
      titleStrong
    ];
    if (issuer) nodes.push(document.createTextNode(` \u00B7 ${issuer}`));
    lightboxCaptionEl.replaceChildren(...nodes);

    const showNav = thumbs.length > 1;
    lightboxPrevBtn.hidden = !showNav;
    lightboxNextBtn.hidden = !showNav;

    // Sync slider position cleanly behind the lightbox
    if (card) card.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }

  function openLightboxFromThumb(thumb) {
    const thumbs = getLightboxThumbs();
    const idx = thumbs.indexOf(thumb);
    if (idx === -1) return;
    renderLightboxAt(idx);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    lightboxImg.src = '';
    currentLightboxIndex = -1;
  }

  document.querySelectorAll('.cert-thumb[data-full]').forEach(thumb => {
    thumb.addEventListener('click', () => {
      if (dragMoved) return;
      openLightboxFromThumb(thumb);
    });
    thumb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightboxFromThumb(thumb);
      }
    });
  });

  lightboxPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLightboxAt(currentLightboxIndex - 1);
  });
  lightboxNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLightboxAt(currentLightboxIndex + 1);
  });
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') renderLightboxAt(currentLightboxIndex - 1);
    else if (e.key === 'ArrowRight') renderLightboxAt(currentLightboxIndex + 1);
  });

  buildDots();
  updateSliderUI();

  // Direct "Show Certificate" triggers (e.g. from Experience section)
  document.querySelectorAll('[data-open-cert]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetCode = btn.getAttribute('data-open-cert');
      const targetCard = certCards.find(c => {
        const num = c.querySelector('.cert-num');
        return num && num.textContent.trim() === targetCode;
      });
      if (!targetCard) return;
      if (targetCard.hidden) applyFilter('all');
      const thumb = targetCard.querySelector('.cert-thumb[data-full]');
      if (thumb) openLightboxFromThumb(thumb);
    });
  });

  // ============================================
  // TUX PENGUIN ROAMING MASCOT & EXPLORER GUIDE
  // ============================================
  (function initTuxMascot(){
    const stage = document.getElementById('tuxStage');
    const bot = document.getElementById('tuxBot');
    const bubble = document.getElementById('tuxBubble');
    const bubbleClose = document.getElementById('tuxBubbleClose');
    const moodLabel = document.getElementById('tuxMoodLabel');
    const bubbleText = document.getElementById('tuxBubbleText');
    const explorerCountEl = document.getElementById('tuxExplorerCount');
    const exploreBtn = document.getElementById('tuxExploreBtn');
    const emoteFx = document.getElementById('tuxEmoteFx');
    const hideBtn = document.getElementById('tuxHideBtn');
    const recallBtn = document.getElementById('tuxRecallBtn');
    const pupils = stage ? stage.querySelector('.tux-pupils') : null;
    if (!stage || !bot) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sections = [
      { id: 'home', label: 'Hero' },
      { id: 'about', label: 'About' },
      { id: 'experience', label: 'Experience' },
      { id: 'skills', label: 'Skills' },
      { id: 'certificates', label: 'Certificates' },
      { id: 'projects', label: 'Projects' },
      { id: 'education', label: 'Education' },
      { id: 'contact', label: 'Contact' }
    ];

    const sectionScript = {
      home: [
        { emote: 'wave', action: 'wave', mood: 'tux.sh · greeting', fx: '👋', text: "whoami? Tux.sh! Scroll down — Nitin's cyber lab awaits." },
        { emote: 'wink', action: 'clap', mood: 'tux.sh · pro tip', fx: '📄', text: "Grab Nitin's Resume PDF right there before I eat all the bandwidth!" },
        { emote: 'cool', action: 'cheer', mood: 'tux.sh · root check', fx: '🐧', text: "No sudo password needed to explore this portfolio. Waddle along!" }
      ],
      about: [
        { emote: 'happy', action: 'shrug', mood: 'tux.sh · dossier', fx: '🐟', text: "20 years old & securing clouds? Meanwhile I'm guarding imaginary fish." },
        { emote: 'wink', action: 'stretch', mood: 'tux.sh · fun fact', fx: '☕', text: "Rumor has it `sudo apt-get coffee` fuels 99% of Nitin's morning scans." },
        { emote: 'wave', action: 'wave', mood: 'tux.sh · status', fx: '🛡️', text: "B.Tech CS + CyberSec at Acropolis Institute of Technology & Research!" }
      ],
      experience: [
        { emote: 'scan', action: 'clap', mood: 'tux.sh · field ops', fx: '🛡️', text: "Real-world CyberSec internship! Click 'Show Certificate' to view the badge!" },
        { emote: 'cool', action: 'cheer', mood: 'tux.sh · vapt labs', fx: '🧪', text: "Nmap, Burp Suite, Wireshark & Metasploit — Nitin tested them all in labs!" }
      ],
      skills: [
        { emote: 'cool', action: 'cheer', mood: 'tux.sh · leet mode', fx: '😎', text: "Python + Wazuh + CloudSec? Okay, now I NEED the cyber shades." },
        { emote: 'dance', action: 'dance', mood: 'tux.sh · flexing', fx: '⚡', text: "My top skill is waddling at 60 FPS. Nitin's got the actual toolkit!" },
        { emote: 'scan', action: 'stretch', mood: 'tux.sh · inspecting', fx: '🔍', text: "From Burp Suite to GenAI security — solid stack down there." }
      ],
      certificates: [
        { emote: 'scan', action: 'clap', mood: 'tux.sh · verifying', fx: '🏅', text: "16 certs! Slide the row horizontally or click one to zoom in!" },
        { emote: 'happy', action: 'cheer', mood: 'tux.sh · tip', fx: '✨', text: "Try the Cyber, CTF, or AI filter pills — and don't miss Auto-slide!" },
        { emote: 'cool', action: 'jump', mood: 'tux.sh · impressed', fx: '🎖️', text: "Cisco, OPSWAT, Fortinet, CENTRI, NPTEL... Nitin collects certs like I collect pebbles!" }
      ],
      projects: [
        { emote: 'scan', action: 'jump', mood: 'tux.sh · scanning', fx: '🚨', text: "NetSentinel spots port scans faster than I spot incoming herring!" },
        { emote: 'cool', action: 'shrug', mood: 'tux.sh · anti-phish', fx: '🪝', text: "PhishGuard uses AI to dodge sketchy links. 10/10 penguin-approved." },
        { emote: 'happy', action: 'clap', mood: 'tux.sh · build check', fx: '💊', text: "Seen MediShop Connect yet? Real-time pharmacy locator & orders!" }
      ],
      education: [
        { emote: 'happy', action: 'cheer', mood: 'tux.sh · proud', fx: '🎓', text: "From school days to B.Tech Cybersecurity — proud penguin tears!" },
        { emote: 'dance', action: 'dance', mood: 'tux.sh · xp boost', fx: '📈', text: "CGPA climbing, CTF badges stacking. Keep scrolling to the end!" }
      ],
      contact: [
        { emote: 'wave', action: 'wave', mood: 'tux.sh · ping me', fx: '📬', text: "Made it to Contact! Drop Nitin an email or ping LinkedIn before I nap." },
        { emote: 'wink', action: 'clap', mood: 'tux.sh · open to work', fx: '🤝', text: "Looking for a driven security intern or analyst? Nitin's one click away!" }
      ]
    };

    const boopQuips = [
      { emote: 'surprised', action: 'jump', mood: 'tux.sh · booped!', fx: '❗', text: "Hey!! Watch the beak! Boing!!" },
      { emote: 'happy', action: 'clap', mood: 'tux.sh · ticklish', fx: '💚', text: "Clap clap! Free penguin belly rubs give +10 morale boost." },
      { emote: 'dance', action: 'flip', mood: 'tux.sh · flip!', fx: '🌀', text: "360 penguin flip! Wait... did anyone catch that?!" },
      { emote: 'cool', action: 'cheer', mood: 'tux.sh · victory', fx: '🕶️', text: "01110000 01100101 01101110 01100111 01110101 01101001 01101110!" },
      { emote: 'wink', action: 'shrug', mood: 'tux.sh · shrug', fx: '🤷', text: "No bugs here, only cyber-penguin cardio!" },
      { emote: 'happy', action: 'stretch', mood: 'tux.sh · stretch', fx: '⚡', text: "Big wing stretch! Ready to explore more sections?" }
    ];

    const explored = new Set(['home']);
    let currentSectionId = 'home';
    let posX = Math.max(20, window.innerWidth - 110);
    let posY = Math.max(120, window.innerHeight - 115);
    let walkTimeout = null;
    let actionTimeout = null;
    let roamTimer = null;
    let idleActionTimer = null;
    let idleSleepTimer = null;
    let bubbleHideTimer = null;
    let isDismissed = false;
    let isDraggingBot = false;
    let dragMovedBot = false;
    let dragStartX = 0, dragStartY = 0, startPosX = 0, startPosY = 0;
    let lastScrollY = window.scrollY;
    let boopIndex = 0;
    let celebratedAll = false;

    function clampPos(x, y) {
      const botW = window.innerWidth <= 640 ? 64 : 76;
      const botH = window.innerWidth <= 640 ? 74 : 88;
      const minX = 14;
      const maxX = Math.max(minX, window.innerWidth - botW - 14);
      const minY = 92;
      const maxY = Math.max(minY, window.innerHeight - botH - 14);
      return {
        x: Math.min(maxX, Math.max(minX, x)),
        y: Math.min(maxY, Math.max(minY, y))
      };
    }

    function updateAlignment(targetX) {
      const mid = window.innerWidth / 2;
      stage.classList.remove('align-left', 'align-right');
      if (targetX < 180) stage.classList.add('align-left');
      else if (targetX > window.innerWidth - 200) stage.classList.add('align-right');
      else if (targetX < mid) stage.classList.add('align-left');
      else stage.classList.add('align-right');
    }

    function triggerFx(symbol) {
      if (!symbol || !emoteFx) return;
      emoteFx.textContent = symbol;
      emoteFx.classList.remove('pop');
      void emoteFx.offsetWidth;
      emoteFx.classList.add('pop');
    }

    function setAction(action, durationMs) {
      clearTimeout(actionTimeout);
      const nextAction = prefersReduced ? 'idle' : (action || 'idle');
      if (nextAction === 'jump' || nextAction === 'flip') {
        stage.setAttribute('data-action', 'idle');
        void stage.offsetWidth;
      }
      stage.setAttribute('data-action', nextAction);
      if (durationMs && nextAction !== 'idle' && nextAction !== 'sleep') {
        actionTimeout = setTimeout(() => {
          const cur = stage.getAttribute('data-action');
          if (cur === nextAction) stage.setAttribute('data-action', 'idle');
        }, durationMs);
      }
    }

    function setEmote(emote, fxSymbol, action, actionMs) {
      stage.setAttribute('data-emote', emote || 'normal');
      if (action) setAction(action, actionMs);
      if (fxSymbol) triggerFx(fxSymbol);
    }

    function updateExplorerUI() {
      const count = explored.size;
      explorerCountEl.textContent = `${count}/${sections.length} explored`;
      const nextUnvisited = sections.find(s => !explored.has(s.id));
      if (nextUnvisited) {
        exploreBtn.textContent = `Visit ${nextUnvisited.label} \u2192`;
        exploreBtn.dataset.target = nextUnvisited.id;
      } else {
        const curIdx = sections.findIndex(s => s.id === currentSectionId);
        const nextSec = sections[(curIdx + 1) % sections.length];
        exploreBtn.textContent = `Jump to ${nextSec.label} \u2192`;
        exploreBtn.dataset.target = nextSec.id;
      }
    }

    function showBubble(entry, autoCloseMs) {
      if (isDismissed || lightbox.classList.contains('open')) return;
      if (entry) {
        moodLabel.textContent = entry.mood;
        bubbleText.textContent = entry.text;
        const holdMs = entry.action === 'jump' || entry.action === 'flip' ? 850 : 2400;
        setEmote(entry.emote, entry.fx, entry.action, holdMs);
      }
      updateExplorerUI();
      bubble.classList.add('is-open');
      clearTimeout(bubbleHideTimer);
      if (autoCloseMs) {
        bubbleHideTimer = setTimeout(() => {
          if (!stage.matches(':hover')) bubble.classList.remove('is-open');
        }, autoCloseMs);
      }
    }

    function moveTuxTo(targetX, targetY, mode = 'auto', onArriveAction) {
      if (isDismissed) return;
      const clamped = clampPos(targetX, targetY);
      const dx = clamped.x - posX;
      const dy = clamped.y - posY;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 12) {
        stage.classList.toggle('face-left', dx < 0);
      }
      posX = clamped.x;
      posY = clamped.y;
      updateAlignment(posX);

      const isRun = mode === 'run' || (mode === 'auto' && dist > 230);
      const durationMs = isRun
        ? Math.max(700, Math.min(1350, dist * 2.2))
        : Math.max(1200, Math.min(2500, dist * 7.5));

      if (!prefersReduced && dist > 8) {
        stage.style.transitionDuration = (durationMs / 1000).toFixed(2) + 's';
        stage.style.transitionTimingFunction = isRun
          ? 'cubic-bezier(.25,.9,.35,1)'
          : 'cubic-bezier(.34,1.25,.64,1)';
        setAction(isRun ? 'run' : 'walk');
        clearTimeout(walkTimeout);
        walkTimeout = setTimeout(() => {
          if (onArriveAction) setAction(onArriveAction, 1600);
          else setAction('idle');
        }, durationMs);
      } else {
        setAction(onArriveAction || 'idle', 1200);
      }
      stage.style.transform = `translate3d(${Math.round(posX)}px, ${Math.round(posY)}px, 0)`;
    }

    function pickWaypointForSection(secId) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw <= 640;
      // Keep Tux along bottom or outer side lanes so it stays entertaining without blocking main content
      const lanes = isMobile
        ? [
            { x: vw - 80, y: vh - 96 },
            { x: 18, y: vh - 96 }
          ]
        : [
            { x: vw - 108, y: vh - 112 },
            { x: 24, y: vh - 112 },
            { x: vw - 114, y: Math.max(120, vh * 0.56) },
            { x: 24, y: Math.max(120, vh * 0.62) },
            { x: vw * 0.78, y: vh - 106 },
            { x: vw * 0.14, y: vh - 106 }
          ];
      // Slight bias by section + randomness
      const seedOffset = sections.findIndex(s => s.id === secId);
      const candidates = lanes.filter(p => Math.hypot(p.x - posX, p.y - posY) > 70);
      const pool = candidates.length ? candidates : lanes;
      const pick = pool[(Math.floor(Math.random() * pool.length) + Math.max(0, seedOffset)) % pool.length];
      return {
        x: pick.x + (Math.random() * 24 - 12),
        y: pick.y + (Math.random() * 14 - 7)
      };
    }

    function reactToSection(secId, forceSpeak) {
      const firstVisit = !explored.has(secId);
      explored.add(secId);
      currentSectionId = secId;

      if (explored.size === sections.length && !celebratedAll) {
        celebratedAll = true;
        showBubble({
          emote: 'dance',
          action: 'flip',
          mood: `tux.sh · ${sections.length}/${sections.length} badge!`,
          fx: '🏆',
          text: `${sections.length}/${sections.length} sections explored! You're officially a Certified Portfolio Explorer!`
        }, 7000);
        return;
      }

      if (firstVisit || forceSpeak) {
        const lines = sectionScript[secId] || sectionScript.home;
        const entry = lines[Math.floor(Math.random() * lines.length)];
        showBubble(entry, 6200);
      } else {
        updateExplorerUI();
      }
    }

    function resetIdleTimer() {
      clearTimeout(idleSleepTimer);
      if (stage.getAttribute('data-emote') === 'sleep') {
        setEmote('wave', '👋', 'stretch', 1400);
      }
      idleSleepTimer = setTimeout(() => {
        if (!isDismissed && !lightbox.classList.contains('open')) {
          showBubble({
            emote: 'sleep',
            action: 'sleep',
            mood: 'tux.sh · zZz...',
            fx: '💤',
            text: "Psst... still there? Click 'Next section' before I snooze!"
          }, 5500);
        }
      }, 21000);
    }

    // Track active section & scroll speed (fast scroll makes Tux sprint!)
    let scrollTicking = false;
    function detectActiveSection() {
      const curY = window.scrollY;
      const scrollSpeed = Math.abs(curY - lastScrollY);
      lastScrollY = curY;

      const marker = window.innerHeight * 0.42;
      let active = 'home';
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= marker && rect.bottom >= 80) {
          active = sec.id;
        }
      }
      if (active !== currentSectionId) {
        const wp = pickWaypointForSection(active);
        const lines = sectionScript[active] || sectionScript.home;
        const nextEntry = lines[Math.floor(Math.random() * lines.length)];
        moveTuxTo(wp.x, wp.y, scrollSpeed > 180 ? 'run' : 'auto', nextEntry.action);
        reactToSection(active, true);
      }
    }

    window.addEventListener('scroll', () => {
      resetIdleTimer();
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        detectActiveSection();
        scrollTicking = false;
      });
    }, { passive: true });

    // Natural body gestures while hanging out in a section (wave, stretch, clap, jump, shrug)
    function scheduleIdleBodyMove() {
      clearTimeout(idleActionTimer);
      idleActionTimer = setTimeout(() => {
        const curAction = stage.getAttribute('data-action');
        if (!isDismissed && !isDraggingBot && curAction === 'idle' && !lightbox.classList.contains('open')) {
          const moves = [
            { action: 'wave', emote: 'wave', fx: null, ms: 1600 },
            { action: 'stretch', emote: 'happy', fx: null, ms: 1800 },
            { action: 'clap', emote: 'happy', fx: '👏', ms: 1400 },
            { action: 'jump', emote: 'wink', fx: null, ms: 800 },
            { action: 'shrug', emote: 'wink', fx: null, ms: 1500 },
            { action: 'cheer', emote: 'cool', fx: null, ms: 1500 }
          ];
          const pick = moves[Math.floor(Math.random() * moves.length)];
          setEmote(pick.emote, pick.fx, pick.action, pick.ms);
        }
        scheduleIdleBodyMove();
      }, 3600 + Math.random() * 2600);
    }

    // Random autonomous roaming (alternates walking, running across screen, and hopping)
    function scheduleRoam() {
      clearTimeout(roamTimer);
      const delay = 6200 + Math.random() * 4200;
      roamTimer = setTimeout(() => {
        if (!isDismissed && !isDraggingBot && !lightbox.classList.contains('open') && !stage.matches(':hover')) {
          const wp = pickWaypointForSection(currentSectionId);
          const roamStyle = Math.random() < 0.35 ? 'run' : 'walk';
          const arriveMoves = ['wave', 'jump', 'clap', 'cheer', 'stretch'];
          const arrive = arriveMoves[Math.floor(Math.random() * arriveMoves.length)];
          moveTuxTo(wp.x, wp.y, roamStyle, arrive);
          if (Math.random() < 0.55) {
            const lines = sectionScript[currentSectionId] || sectionScript.home;
            const entry = lines[Math.floor(Math.random() * lines.length)];
            showBubble(entry, 5200);
          } else {
            const idleEmotes = ['wink', 'cool', 'wave', 'happy'];
            setEmote(idleEmotes[Math.floor(Math.random() * idleEmotes.length)]);
          }
        }
        scheduleRoam();
      }, delay);
    }

    // Eye tracking toward cursor
    window.addEventListener('pointermove', (e) => {
      resetIdleTimer();
      if (isDraggingBot) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.hypot(dx, dy) > 5) dragMovedBot = true;
        if (dragMovedBot) {
          const clamped = clampPos(startPosX + dx, startPosY + dy);
          posX = clamped.x;
          posY = clamped.y;
          updateAlignment(posX);
          stage.style.transform = `translate3d(${Math.round(posX)}px, ${Math.round(posY)}px, 0)`;
        }
        return;
      }
      if (!pupils || prefersReduced || isDismissed) return;
      const rect = bot.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.32;
      const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
      const facingFlip = stage.classList.contains('face-left') ? -1 : 1;
      const ox = Math.cos(angle) * 1.9 * facingFlip;
      const oy = Math.sin(angle) * 1.6;
      pupils.style.transform = `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px)`;
    }, { passive: true });

    // Drag or click Tux for funny reactions
    bot.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      isDraggingBot = true;
      dragMovedBot = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      startPosX = posX;
      startPosY = posY;
      stage.classList.add('is-dragging');
      setAction('shrug');
    });
    window.addEventListener('pointerup', () => {
      if (!isDraggingBot) return;
      isDraggingBot = false;
      stage.classList.remove('is-dragging');
      if (dragMovedBot) setAction('jump', 800);
      else setAction('idle');
      setTimeout(() => { dragMovedBot = false; }, 60);
    });

    bot.addEventListener('click', () => {
      if (dragMovedBot) return;
      resetIdleTimer();
      const quip = boopQuips[boopIndex % boopQuips.length];
      boopIndex++;
      showBubble(quip, 6000);
    });

    stage.addEventListener('mouseenter', () => {
      clearTimeout(bubbleHideTimer);
      bubble.classList.add('is-open');
      if (stage.getAttribute('data-action') === 'idle') setAction('wave', 1400);
    });
    stage.addEventListener('mouseleave', () => {
      bubbleHideTimer = setTimeout(() => {
        bubble.classList.remove('is-open');
      }, 3600);
    });

    bubbleClose.addEventListener('click', (e) => {
      e.stopPropagation();
      bubble.classList.remove('is-open');
    });

    exploreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetId = exploreBtn.dataset.target || 'about';
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        setEmote('happy', '🚀', 'flip', 900);
        targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    });

    hideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isDismissed = true;
      stage.classList.add('is-hidden');
      recallBtn.classList.add('is-visible');
      clearTimeout(roamTimer);
      clearTimeout(idleActionTimer);
      clearTimeout(idleSleepTimer);
    });

    recallBtn.addEventListener('click', () => {
      isDismissed = false;
      recallBtn.classList.remove('is-visible');
      stage.classList.remove('is-hidden');
      const wp = pickWaypointForSection(currentSectionId);
      moveTuxTo(wp.x, wp.y, 'run', 'jump');
      showBubble({ emote: 'wave', action: 'wave', mood: 'tux.sh · back!', fx: '🐧', text: "Miss me? Let's keep exploring!" }, 5000);
      scheduleRoam();
      scheduleIdleBodyMove();
      resetIdleTimer();
    });

    // Keep Tux quiet while certificate lightbox is open
    const lbObserver = new MutationObserver(() => {
      if (lightbox.classList.contains('open')) {
        bubble.classList.remove('is-open');
      }
    });
    lbObserver.observe(lightbox, { attributes: true, attributeFilter: ['class'] });

    window.addEventListener('resize', () => {
      if (isDismissed) return;
      const clamped = clampPos(posX, posY);
      posX = clamped.x;
      posY = clamped.y;
      updateAlignment(posX);
      stage.style.transform = `translate3d(${Math.round(posX)}px, ${Math.round(posY)}px, 0)`;
    });

    // Initial placement & friendly wave greeting
    const initPos = clampPos(window.innerWidth - 108, window.innerHeight - 114);
    posX = initPos.x;
    posY = initPos.y;
    updateAlignment(posX);
    stage.style.transform = `translate3d(${Math.round(posX)}px, ${Math.round(posY)}px, 0)`;
    setTimeout(() => {
      if (!isDismissed) showBubble(sectionScript.home[0], 6500);
    }, 900);
    scheduleRoam();
    scheduleIdleBodyMove();
    resetIdleTimer();
  })();

  // ============================================
  // DAY / NIGHT INTERACTIVE CYBER NETWORK MESH
  // ============================================
  (function initNetworkMesh(){
    const canvas = document.getElementById('bgNetworkCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const palettes = {
      dark: {
        nodeColors: ['rgba(51, 214, 166, 0.72)', 'rgba(56, 189, 248, 0.68)', 'rgba(240, 169, 62, 0.62)'],
        nodeGlow: 'rgba(51, 214, 166, 0.35)',
        lineRGB: [51, 214, 166],
        altLineRGB: [56, 189, 248],
        lineAlpha: 0.20,
        cursorLineAlpha: 0.42,
        cursorGlowInner: 'rgba(51, 214, 166, 0.10)',
        cursorGlowOuter: 'rgba(56, 189, 248, 0)',
        packetColor: 'rgba(51, 214, 166, 0.92)',
        pingColor: [56, 189, 248]
      },
      light: {
        nodeColors: ['rgba(20, 130, 98, 0.56)', 'rgba(2, 132, 199, 0.52)', 'rgba(217, 119, 6, 0.48)'],
        nodeGlow: 'rgba(31, 143, 108, 0.18)',
        lineRGB: [31, 143, 108],
        altLineRGB: [2, 132, 199],
        lineAlpha: 0.16,
        cursorLineAlpha: 0.34,
        cursorGlowInner: 'rgba(31, 143, 108, 0.08)',
        cursorGlowOuter: 'rgba(2, 132, 199, 0)',
        packetColor: 'rgba(2, 132, 199, 0.85)',
        pingColor: [31, 143, 108]
      }
    };

    let currentTheme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    let width = 0, height = 0, dpr = 1;
    let nodes = [];
    let packets = [];
    let pings = [];
    let rafId = null;
    const pointer = { x: -9999, y: -9999, active: false };
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    function createNodes() {
      const area = width * height;
      const targetCount = Math.max(28, Math.min(90, Math.round(area / 19500)));
      nodes = [];
      for (let i = 0; i < targetCount; i++) {
        const speed = 0.22 + Math.random() * 0.38;
        const angle = Math.random() * Math.PI * 2;
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.5 + Math.random() * 2.1,
          colorIdx: i % 9 === 0 ? 2 : (i % 3 === 0 ? 1 : 0),
          depth: 0.5 + Math.random() * 0.7,
          pulseOffset: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
      if (reducedMotion) renderFrame(0);
    }

    function spawnPacket(a, b) {
      if (packets.length >= 14) return;
      packets.push({ a, b, t: 0, speed: 0.015 + Math.random() * 0.018 });
    }

    function renderFrame(timeMs) {
      const pal = palettes[currentTheme];
      ctx.clearRect(0, 0, width, height);

      // Soft pointer spotlight synced to Day/Night palette
      if (pointer.active) {
        const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 210);
        grad.addColorStop(0, pal.cursorGlowInner);
        grad.addColorStop(1, pal.cursorGlowOuter);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      const linkDist = width < 640 ? 115 : 155;
      const cursorDist = 175;
      scrollVelocity *= 0.88;

      if (!reducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy - scrollVelocity * 0.035 * n.depth;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const d = Math.hypot(dx, dy);
            if (d > 28 && d < cursorDist) {
              // Gentle magnetic pull toward cursor
              n.x += (dx / d) * 0.16;
              n.y += (dy / d) * 0.16;
            }
          }

          if (n.x < -20) n.x = width + 20;
          else if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          else if (n.y > height + 20) n.y = -20;
        }
      }

      // Draw mesh connections
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const strength = 1 - dist / linkDist;
            const rgb = (i + j) % 3 === 0 ? pal.altLineRGB : pal.lineRGB;
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(strength * pal.lineAlpha).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (!reducedMotion && Math.random() < 0.0007) {
              spawnPacket(a, b);
            }
          }
        }

        // Connect nearby nodes to cursor
        if (pointer.active) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < cursorDist) {
            const strength = 1 - dist / cursorDist;
            const rgb = pal.altLineRGB;
            ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(strength * pal.cursorLineAlpha).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw traveling telemetry packets along edges
      if (!reducedMotion) {
        ctx.fillStyle = pal.packetColor;
        for (let i = packets.length - 1; i >= 0; i--) {
          const p = packets[i];
          p.t += p.speed;
          const dist = Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y);
          if (p.t >= 1 || dist > linkDist * 1.25) {
            packets.splice(i, 1);
            continue;
          }
          const px = p.a.x + (p.b.x - p.a.x) * p.t;
          const py = p.a.y + (p.b.y - p.a.y) * p.t;
          ctx.beginPath();
          ctx.arc(px, py, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const pulse = reducedMotion ? 1 : 0.85 + 0.25 * Math.sin(timeMs * 0.002 + n.pulseOffset);
        ctx.fillStyle = pal.nodeColors[n.colorIdx];
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw subtle click ping rings
      if (!reducedMotion) {
        for (let i = pings.length - 1; i >= 0; i--) {
          const ping = pings[i];
          ping.r += 2.6;
          ping.alpha *= 0.94;
          if (ping.alpha < 0.02 || ping.r > 130) {
            pings.splice(i, 1);
            continue;
          }
          const rgb = pal.pingColor;
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${ping.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(ping.x, ping.y, ping.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    function loop(timeMs) {
      renderFrame(timeMs);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (reducedMotion) {
        renderFrame(0);
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    // Sync seamlessly when user toggles Day / Night mode
    const themeObserver = new MutationObserver(() => {
      currentTheme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      if (reducedMotion) renderFrame(0);
    });
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      pointer.active = false;
    });
    window.addEventListener('click', (e) => {
      if (reducedMotion) return;
      pings.push({ x: e.clientX, y: e.clientY, r: 8, alpha: currentTheme === 'light' ? 0.34 : 0.45 });
    }, { passive: true });
    window.addEventListener('scroll', () => {
      const curY = window.scrollY;
      scrollVelocity = Math.max(-45, Math.min(45, curY - lastScrollY));
      lastScrollY = curY;
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });

    resize();
    start();
  })();
