/* ==========================================================================
   Phoolghar — Interactive Website Logic (Live CMS + Firestore Leads Sync)
   Reads live site config from PG.getConfig() (customized via admin.html)
   Saves every enquiry to BOTH localStorage (pg_leads) & Firestore REST API
   ========================================================================== */

(() => {
  'use strict';

  const PG = window.PG;
  let CFG = PG.getConfig();

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const ARROW_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`;

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  /* ---------------- Apply Live Config to Hero / Footer / Contact ---------------- */
  function applyBranding() {
    const b = CFG.business;
    const h = CFG.hero;

    const heroEyebrow = $('.hero .eyebrow');
    if (heroEyebrow) heroEyebrow.textContent = h.eyebrow;

    const heroH1 = $('.hero h1');
    if (heroH1) heroH1.innerHTML = `${esc(h.titleLine1)}<span class="gold-italic">${esc(h.titleLine2)}</span>`;

    const heroSub = $('.hero-sub');
    if (heroSub) heroSub.textContent = h.subtitle;

    const stats = $$('.hero-stats .stat-item');
    if (stats[0]) { $('b', stats[0]).textContent = h.stat1Val; $('span', stats[0]).textContent = h.stat1Label; }
    if (stats[1]) { $('b', stats[1]).textContent = h.stat2Val; $('span', stats[1]).textContent = h.stat2Label; }
    if (stats[2]) { $('b', stats[2]).textContent = h.stat3Val; $('span', stats[2]).textContent = h.stat3Label; }

    $$('.brand span').forEach(el => { el.textContent = b.name; });
    const fTag = $('.footer-brand p');
    if (fTag) fTag.textContent = b.tagline;

    const reelBtn = $('.hero-ctas a.btn-outline');
    if (reelBtn && b.reelUrl) reelBtn.href = b.reelUrl;

    const contactList = $('.contact-list');
    if (contactList) {
      const tel = String(b.phone1 || '').replace(/\D/g, '');
      contactList.innerHTML = `
        <a href="tel:+${tel}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
          ${esc(b.phone1)}
        </a>
        <a href="mailto:${esc(b.email)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 6L2 7"/></svg>
          ${esc(b.email)}
        </a>
        <span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${esc(b.address)}
        </span>`;
    }
  }

  /* ---------------- Header Scroll & Mobile Menu ---------------- */
  const header = $('#siteHeader');
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });

  menuToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  $$('a', mobileMenu).forEach(a => {
    a.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------------- Services ---------------- */
  const svcGrid = $('#svcGrid');
  const toggleSvcBtn = $('#toggleSvcBtn');
  let showAllServices = false;

  function renderServices() {
    const all = CFG.services || [];
    const featured = all.filter(s => s.featured);
    const list = showAllServices ? all : (featured.length ? featured : all.slice(0, 4));
    svcGrid.innerHTML = list.map(s => `
      <article class="svc-card reveal in" data-service="${esc(s.name)}" role="button" tabindex="0" aria-label="Enquire about ${esc(s.name)}">
        <div class="svc-media">
          <img src="${esc(s.img)}" alt="${esc(s.name)}" loading="lazy">
        </div>
        <div class="svc-body">
          <div>
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.desc)}</p>
            <span class="svc-price-tag">Starting ${esc(s.price)}</span>
          </div>
          <span class="svc-arrow" aria-hidden="true">${ARROW_SVG}</span>
        </div>
      </article>
    `).join('');

    toggleSvcBtn.style.display = all.length > featured.length ? 'inline-flex' : 'none';
    toggleSvcBtn.innerHTML = showAllServices
      ? `Show Featured Services`
      : `View All ${all.length} Services <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
  }

  svcGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.svc-card');
    if (!card) return;
    openEnquiryModal(card.dataset.service);
  });

  svcGrid.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.svc-card');
      if (!card) return;
      e.preventDefault();
      openEnquiryModal(card.dataset.service);
    }
  });

  toggleSvcBtn.addEventListener('click', () => {
    showAllServices = !showAllServices;
    renderServices();
  });

  /* ---------------- Packages ---------------- */
  const pkgCards = $('#pkgCards');
  const pkgTabs = $$('.pkg-tab');
  let activePkgGroup = 'celebrations';

  function renderPackages() {
    const list = (CFG.packages && CFG.packages[activePkgGroup]) || [];
    pkgCards.innerHTML = list.map(p => `
      <div class="pkg-card${p.popular ? ' popular' : ''}">
        ${p.popular ? '<span class="pkg-badge">Most Popular</span>' : ''}
        <h3>${esc(p.name)}</h3>
        <div class="pkg-price">${esc(p.price)}</div>
        <span class="pkg-onwards">${esc(p.sub || '')}</span>
        <ul class="pkg-list">
          ${(p.features || []).map(f => `<li>${CHECK_SVG}<span>${esc(f)}</span></li>`).join('')}
        </ul>
        <button class="btn ${p.popular ? 'btn-gold' : 'btn-outline'} btn-sm btn-block" type="button" data-pkg="${esc(p.name)} (${esc(p.price)})">
          Enquire Now <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
        </button>
      </div>
    `).join('');
  }

  pkgTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      activePkgGroup = tab.dataset.group;
      pkgTabs.forEach(t => t.classList.toggle('active', t === tab));
      renderPackages();
    });
  });

  pkgCards.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-pkg]');
    if (!btn) return;
    openEnquiryModal(btn.dataset.pkg);
  });

  /* ---------------- Gallery & Lightbox ---------------- */
  const galleryGrid = $('#galleryGrid');
  const galleryFilters = $('#galleryFilters');
  const toggleGalleryBtn = $('#toggleGalleryBtn');
  let galleryExpanded = false;
  let galleryCat = 'all';
  let currentVisiblePhotos = [];
  let lbIndex = 0;

  function renderGallery() {
    const all = CFG.gallery || [];
    const base = galleryExpanded ? all : all.filter(p => p.featured).slice(0, 5);
    currentVisiblePhotos = (galleryExpanded && galleryCat !== 'all')
      ? base.filter(p => p.cat === galleryCat)
      : base;

    galleryGrid.classList.toggle('expanded', galleryExpanded);
    galleryFilters.classList.toggle('show', galleryExpanded);

    galleryGrid.innerHTML = currentVisiblePhotos.map((p, i) => `
      <div class="gal-item" data-index="${i}" role="button" tabindex="0" aria-label="Open photo: ${esc(p.alt)}">
        <img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy">
        <span class="gal-cap">${esc(p.alt)}</span>
      </div>
    `).join('');

    toggleGalleryBtn.innerHTML = galleryExpanded
      ? `Show Highlights ↑`
      : `View Full Gallery <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
  }

  toggleGalleryBtn.addEventListener('click', () => {
    galleryExpanded = !galleryExpanded;
    if (!galleryExpanded) {
      galleryCat = 'all';
      $$('.filter-pill', galleryFilters).forEach(b => b.classList.toggle('active', b.dataset.cat === 'all'));
    }
    renderGallery();
  });

  galleryFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-pill');
    if (!btn) return;
    galleryCat = btn.dataset.cat;
    $$('.filter-pill', galleryFilters).forEach(b => b.classList.toggle('active', b === btn));
    renderGallery();
  });

  const lightbox = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');

  function openLightbox(index) {
    lbIndex = (index + currentVisiblePhotos.length) % currentVisiblePhotos.length;
    const item = currentVisiblePhotos[lbIndex];
    if (!item) return;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCap.textContent = `${item.alt}  (${lbIndex + 1} / ${currentVisiblePhotos.length})`;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  galleryGrid.addEventListener('click', (e) => {
    const item = e.target.closest('.gal-item');
    if (!item) return;
    openLightbox(Number(item.dataset.index));
  });

  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', (e) => { e.stopPropagation(); openLightbox(lbIndex - 1); });
  $('#lbNext').addEventListener('click', (e) => { e.stopPropagation(); openLightbox(lbIndex + 1); });
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  /* ---------------- Testimonials Carousel ---------------- */
  const testText = $('#testText');
  const testName = $('#testName');
  const testMeta = $('#testMeta');
  const testAvatar = $('#testAvatar');
  const testDots = $('#testDots');
  let revIdx = 0;
  let revTimer;

  function renderReview(idx) {
    const list = CFG.reviews || [];
    if (!list.length) return;
    revIdx = (idx + list.length) % list.length;
    const r = list[revIdx];
    testText.textContent = r.quote;
    testName.textContent = r.name;
    testMeta.textContent = r.meta;
    testAvatar.textContent = r.initials || r.name.slice(0, 2).toUpperCase();
    testDots.innerHTML = list.map((_, i) =>
      `<button class="test-dot${i === revIdx ? ' active' : ''}" type="button" aria-label="View review ${i + 1}" data-idx="${i}"></button>`
    ).join('');
  }

  function restartReviewTimer() {
    clearInterval(revTimer);
    revTimer = setInterval(() => renderReview(revIdx + 1), 6500);
  }

  $('#revPrev').addEventListener('click', () => { renderReview(revIdx - 1); restartReviewTimer(); });
  $('#revNext').addEventListener('click', () => { renderReview(revIdx + 1); restartReviewTimer(); });
  testDots.addEventListener('click', (e) => {
    const dot = e.target.closest('.test-dot');
    if (!dot) return;
    renderReview(Number(dot.dataset.idx));
    restartReviewTimer();
  });

  /* ---------------- FAQ Accordion ---------------- */
  const faqList = $('#faqList');
  function renderFaqs() {
    const list = CFG.faqs || [];
    faqList.innerHTML = list.map((f, i) => `
      <div class="faq-item${i === 0 ? ' open' : ''}">
        <button class="faq-q" type="button" aria-expanded="${i === 0}">
          <span>${esc(f.q)}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div class="faq-a" style="${i === 0 ? 'max-height:260px' : ''}">
          <div class="faq-a-inner">${esc(f.a)}</div>
        </div>
      </div>
    `).join('');
  }

  faqList.addEventListener('click', (e) => {
    const btn = e.target.closest('.faq-q');
    if (!btn) return;
    const item = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');

    $$('.faq-item', faqList).forEach(el => {
      el.classList.remove('open');
      $('.faq-q', el).setAttribute('aria-expanded', 'false');
      $('.faq-a', el).style.maxHeight = '0px';
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      const panel = $('.faq-a', item);
      panel.style.maxHeight = panel.scrollHeight + 'px';
    }
  });

  /* ---------------- Enquiry Modal & Lead Sync ---------------- */
  const enqModal = $('#enqModal');
  const enqForm = $('#enqForm');
  const enqFormWrap = $('#enqFormWrap');
  const enqSuccess = $('#enqSuccess');
  const fEvent = $('#fEvent');
  const fDate = $('#fDate');

  function populateEventSelect() {
    const svcOpts = (CFG.services || []).map(s => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('');
    const pkgOpts = []
      .concat((CFG.packages && CFG.packages.celebrations) || [])
      .concat((CFG.packages && CFG.packages.weddings) || [])
      .map(p => `<option value="${esc(p.name)} (${esc(p.price)})">Package: ${esc(p.name)} (${esc(p.price)})</option>`)
      .join('');
    fEvent.innerHTML = `<option value="">Select event or package</option>${svcOpts}${pkgOpts}<option value="Other / Custom">Other / Custom Event</option>`;
  }

  fDate.min = new Date().toISOString().split('T')[0];

  function openEnquiryModal(preselect = '') {
    enqFormWrap.style.display = 'block';
    enqSuccess.style.display = 'none';
    if (preselect) {
      const match = Array.from(fEvent.options).find(o => o.value === preselect || o.text.includes(preselect));
      if (match) {
        fEvent.value = match.value;
      } else {
        const opt = document.createElement('option');
        opt.value = preselect;
        opt.textContent = preselect;
        fEvent.appendChild(opt);
        fEvent.value = preselect;
      }
    }
    enqModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#fName').focus(), 120);
  }

  function closeEnquiryModal() {
    enqModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  $$('[data-open-enquiry]').forEach(el => {
    el.addEventListener('click', () => openEnquiryModal(el.dataset.openEnquiry || ''));
  });

  $('#enqClose').addEventListener('click', closeEnquiryModal);
  enqModal.addEventListener('click', (e) => { if (e.target === enqModal) closeEnquiryModal(); });
  $('#enqDoneBtn').addEventListener('click', closeEnquiryModal);

  enqForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const lead = {
      name: $('#fName').value.trim(),
      phone: $('#fPhone').value.trim(),
      event: fEvent.value,
      date: fDate.value,
      city: '',
      budget: 0,
      status: 'New',
      notes: $('#fNotes').value.trim(),
      at: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    // Save locally immediately so same-browser Admin always has it
    const local = PG.getLocalLeads();
    local.push(PG.normalizeLead(lead));
    PG.saveLocalLeads(local);

    // Push to Firestore REST API asynchronously so cross-device Admin fetches it
    PG.createRemoteLead(lead).then(remoteId => {
      if (remoteId) {
        const updated = PG.getLocalLeads().filter(x => !(x.name === lead.name && x.phone === lead.phone && x.date === lead.date));
        PG.saveLocalLeads(updated);
      }
    });

    const lines = [
      `Hello ${CFG.business.name}! I would like to enquire about an event:`,
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Event/Package: ${lead.event}`,
      `Event Date: ${lead.date}`,
    ];
    if (lead.notes) lines.push(`Notes: ${lead.notes}`);
    lines.push('Please share a customised quotation.');

    const waNum = CFG.business.waNumber || '919770083866';
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(lines.join('\n'))}`;
    $('#waDirectLink').href = waUrl;
    enqFormWrap.style.display = 'none';
    enqSuccess.style.display = 'block';
    enqForm.reset();

    window.open(waUrl, '_blank', 'noopener');
  });

  /* ---------------- Legal Modal ---------------- */
  const legalModal = $('#legalModal');
  const legalTitle = $('#legalTitle');
  const legalBody = $('#legalBody');

  $$('[data-legal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const legalText = {
        privacy: {
          title: 'Privacy Policy',
          body: `${CFG.business.name} respects your privacy. Enquiry details submitted on this website (name, phone number, event type and date) are used solely to respond to your booking request and manage enquiries in our CRM. We never sell or share your personal details with third parties.`,
        },
        terms: {
          title: 'Terms & Conditions',
          body: `Indicative starting prices are subject to event size, venue, floral availability, and customization. Payment terms: ${CFG.business.paymentTerms}.`,
        },
      };
      const data = legalText[btn.dataset.legal];
      legalTitle.textContent = data.title;
      legalBody.textContent = data.body;
      legalModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  $('#legalClose').addEventListener('click', () => {
    legalModal.classList.remove('open');
    document.body.style.overflow = '';
  });
  legalModal.addEventListener('click', (e) => {
    if (e.target === legalModal) {
      legalModal.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  /* ---------------- Keyboard Navigation ---------------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeEnquiryModal();
      legalModal.classList.remove('open');
      document.body.style.overflow = '';
    } else if (lightbox.classList.contains('open')) {
      if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    }
  });

  /* ---------------- Initial Render + Remote CMS Sync ---------------- */
  function renderAll() {
    applyBranding();
    renderServices();
    renderPackages();
    renderGallery();
    renderReview(0);
    renderFaqs();
    populateEventSelect();
  }

  renderAll();
  restartReviewTimer();

  // Pull latest CMS config from Firestore if available
  PG.loadConfigRemote().then(remoteCfg => {
    if (remoteCfg) {
      CFG = remoteCfg;
      renderAll();
    }
  });

  // Live update if Admin Panel edits config in another tab
  window.addEventListener('storage', (e) => {
    if (e.key === PG.STORAGE_KEYS.config) {
      CFG = PG.getConfig();
      renderAll();
    }
  });

  /* ---------------- Scroll Reveal ---------------- */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  $$('.reveal').forEach(el => observer.observe(el));
})();
