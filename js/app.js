/* ==========================================================================
   Phoolghar — Interactive Website Logic
   All real services, packages, gallery, reviews, FAQs & enquiry flow
   Preserves pg_leads localStorage schema for admin.html compatibility
   ========================================================================== */

(() => {
  'use strict';

  const WA_NUMBER = '919770083866';

  /* ---------------- Data ---------------- */
  const SERVICES = [
    {
      name: 'Wedding Planning',
      desc: 'Complete wedding planning & execution.',
      price: '₹1,10,000',
      img: 'img/service-wedding-luxury.jpg',
      featured: true,
    },
    {
      name: 'Haldi Ceremony',
      desc: 'Vibrant, traditional & fun setups.',
      price: '₹45,000',
      img: 'img/haldi-ceremony.webp',
      featured: true,
    },
    {
      name: 'Mehndi Ceremony',
      desc: 'Colorful decor with a modern touch.',
      price: '₹45,000',
      img: 'img/canopy-seating.webp',
      featured: true,
    },
    {
      name: 'Birthday Decoration',
      desc: 'Themed & personalized birthday setups.',
      price: '₹4,999',
      img: 'img/service-birthday-luxury.jpg',
      featured: true,
    },
    {
      name: 'Anniversary Decoration',
      desc: 'Romantic floral & candlelight styling.',
      price: '₹4,999',
      img: 'img/heart-roses.webp',
    },
    {
      name: 'Baby Shower / God Bharai',
      desc: 'Warm pastel themes for little beginnings.',
      price: '₹7,999',
      img: 'img/baby-shower.webp',
    },
    {
      name: 'Engagement Decoration',
      desc: 'Statement floral rings & couple stage.',
      price: '₹30,000',
      img: 'img/heart-floral.webp',
    },
    {
      name: 'Sangeet Decoration',
      desc: 'Lights, dance floor & grand stage production.',
      price: '₹60,000',
      img: 'img/garba-canopy.webp',
    },
    {
      name: 'Corporate Events',
      desc: 'Professional stage, branding & venue setup.',
      price: '₹9,999',
      img: 'img/stage-concert.webp',
    },
    {
      name: 'Ganesh Pandal Decoration',
      desc: 'Grand festive pandals & floral artistry.',
      price: '₹85,000',
      img: 'img/ganesh-pandal.webp',
    },
    {
      name: 'Destination Weddings',
      desc: 'End-to-end luxury production across India.',
      price: '₹9,99,999',
      img: 'img/elephant-entrance.webp',
    },
  ];

  const PACKAGES = {
    celebrations: [
      {
        name: 'Essential',
        price: '₹4,999',
        sub: 'Onwards',
        features: [
          'Themed Decoration',
          'Basic Setup & Backdrop',
          'Lighting & Ambience',
          'On-ground Support',
        ],
        popular: false,
      },
      {
        name: 'Celebration',
        price: '₹45,000',
        sub: 'Onwards',
        features: [
          'Customized Theme & Decor',
          'Complete Event Setup',
          'Lighting, Floral & Styling',
          'On-site Coordination Team',
        ],
        popular: true,
      },
      {
        name: 'Royal',
        price: '₹1,25,000',
        sub: 'Onwards',
        features: [
          'End-to-End Event Planning',
          'Premium Decor & Florals',
          'Stage, Seating & Guest Setup',
          'Dedicated Event Manager',
        ],
        popular: false,
      },
    ],
    weddings: [
      {
        name: 'Silver Wedding',
        price: 'Price on Request',
        sub: 'Custom Quote',
        features: [
          'Haldi · Mehndi · Sangeet · Reception',
          'Tent, Stage & Mandap Decor',
          'DJ Setup & Lighting',
          'Guest Seating Arrangement',
        ],
        popular: false,
      },
      {
        name: 'Gold Wedding',
        price: '₹6,00,000',
        sub: 'Onwards',
        features: [
          'Everything in Silver Wedding',
          'Couple Entry + SFX Effects',
          '200+ Luxury Guest Seating',
          'Anchor / Host & Premium DJ',
        ],
        popular: true,
      },
      {
        name: 'Platinum Wedding',
        price: '₹10,00,000',
        sub: 'Onwards',
        features: [
          'Everything in Gold Wedding',
          'Baraat on Wheels & Makeup Artist',
          '500+ Luxury Guest Seating',
          'Complete End-to-End Production',
        ],
        popular: false,
      },
    ],
  };

  const GALLERY = [
    { src: 'img/service-wedding-luxury.jpg', alt: 'Floral wedding aisle and illuminated stage', cat: 'weddings', featured: true },
    { src: 'img/garba-canopy.webp', alt: 'Draped canopy lights and celebration seating', cat: 'lighting', featured: true },
    { src: 'img/table-floral.webp', alt: 'Elegant floral table centerpiece and candles', cat: 'weddings', featured: true },
    { src: 'img/heart-floral.webp', alt: 'Blush floral double heart couple backdrop', cat: 'weddings', featured: true },
    { src: 'img/amar-jaspreet.webp', alt: 'Minimal ivory & gold wedding welcome backdrop', cat: 'weddings', featured: true },
    { src: 'img/service-birthday-luxury.jpg', alt: 'Luxury gold & white birthday balloon arch', cat: 'birthdays' },
    { src: 'img/haldi-ceremony.webp', alt: 'Traditional yellow marigold haldi ceremony setup', cat: 'haldi' },
    { src: 'img/canopy-seating.webp', alt: 'Pastel draped canopy seating lounge', cat: 'haldi' },
    { src: 'img/wedding-stage.webp', alt: 'Grand royal wedding reception stage', cat: 'weddings' },
    { src: 'img/elephant-entrance.webp', alt: 'Grand floral elephant wedding entrance', cat: 'weddings' },
    { src: 'img/mandap-decor.webp', alt: 'White and floral royal mandap decor', cat: 'weddings' },
    { src: 'img/flower-home-decor.webp', alt: 'Soft pastel flower home entrance decor', cat: 'haldi' },
    { src: 'img/welcome-wall.webp', alt: 'Custom couple photo welcome wall', cat: 'weddings' },
    { src: 'img/baby-shower.webp', alt: 'Baby shower and God Bharai theme decor', cat: 'birthdays' },
    { src: 'img/ganesh-pandal.webp', alt: 'Grand Ganesh pandal floral decoration', cat: 'lighting' },
    { src: 'img/birthday-ring.webp', alt: 'Ivory floral heart ring birthday setup', cat: 'birthdays' },
    { src: 'img/dholida-entrance.webp', alt: 'Vibrant Dholida themed sangeet entrance', cat: 'lighting' },
    { src: 'img/floral-wall.webp', alt: 'Fresh vertical garden floral wall', cat: 'haldi' },
    { src: 'img/arch-lights.webp', alt: 'Illuminated circular arch lights', cat: 'lighting' },
    { src: 'img/dining-decor.webp', alt: 'Warm outdoor lawn dining decor', cat: 'weddings' },
    { src: 'img/heart-roses.webp', alt: 'Red roses heart anniversary setup', cat: 'birthdays' },
    { src: 'img/temple-decor.webp', alt: 'Traditional temple floral styling', cat: 'haldi' },
    { src: 'img/tent-lights.webp', alt: 'Fairy lights canopy tent ceiling', cat: 'lighting' },
    { src: 'img/tree-lights.webp', alt: 'Garden tree fairy lighting installation', cat: 'lighting' },
    { src: 'img/aerial-stage.webp', alt: 'Aerial view of grand wedding venue setup', cat: 'lighting' },
    { src: 'img/church-decor.webp', alt: 'White rose church wedding aisle decor', cat: 'weddings' },
    { src: 'img/concert-stage.webp', alt: 'Live concert and sangeet stage lighting', cat: 'lighting' },
    { src: 'img/dining-red.webp', alt: 'Evening banquet dining setup', cat: 'weddings' },
    { src: 'img/dj-laser.webp', alt: 'Sangeet DJ laser and sound setup', cat: 'lighting' },
    { src: 'img/rainbow-aerial.webp', alt: 'Colorful draped outdoor celebration venue', cat: 'haldi' },
    { src: 'img/stage-concert.webp', alt: 'Corporate & live event stage setup', cat: 'lighting' },
  ];

  const REVIEWS = [
    {
      quote: '“Best floral work was done for my wedding event by you guys. The decor, coordination and attention to detail were just perfect!”',
      name: 'Rajbeer Shrivastava',
      meta: 'Wedding · Jagdalpur',
      initials: 'RS',
    },
    {
      quote: '“Bahut hi pyaara decoration — jitna expected tha, usse bhi accha. Our whole family couldn’t stop praising the stage and lighting.”',
      name: 'Gautam Dewangan',
      meta: 'Wedding Reception · Bastar',
      initials: 'GD',
    },
    {
      quote: '“Top notch services from enquiry to final execution. Stress-free planning and gorgeous floral setups right on time.”',
      name: 'Kanchi Guru',
      meta: 'Celebration · Jagdalpur',
      initials: 'KG',
    },
    {
      quote: '“Phoolghar transformed our venue into a dream celebration. Every corner felt thoughtful, warm and beautifully curated.”',
      name: 'Ritika & Arjun',
      meta: 'Haldi & Wedding · Raipur',
      initials: 'RA',
    },
  ];

  const FAQS = [
    {
      q: 'Do you provide end-to-end event planning?',
      a: 'Yes! From concept design, florals, lighting, stage & mandap production to guest seating, anchors, DJs and on-ground coordination — we handle everything end-to-end.',
    },
    {
      q: 'Can you customize the decor and theme?',
      a: 'Absolutely. Every event is tailored to your colors, theme, venue size and budget. Share inspiration photos or try our 3D Stage Designer and we will build a custom plan.',
    },
    {
      q: 'Do you handle small events like birthdays?',
      a: 'Yes! Intimate birthdays, anniversaries and baby showers start at just ₹4,999 onwards, with the same care and finish we bring to grand weddings.',
    },
    {
      q: 'Which locations do you operate in?',
      a: 'We are based in Adawal, Jagdalpur (Bastar, Chhattisgarh) and serve Jagdalpur, Raipur, across Chhattisgarh, and destination weddings across India.',
    },
    {
      q: 'How early should we book?',
      a: 'For weddings we recommend booking 2–3 months ahead (peak season dates fill fast). Small celebrations can be booked 1–2 weeks in advance. Payment terms: 20% advance, 60% 7 days prior, 20% after setup.',
    },
  ];

  /* ---------------- Helpers ---------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const ARROW_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
  const CHECK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`;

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
    const list = showAllServices ? SERVICES : SERVICES.filter(s => s.featured);
    svcGrid.innerHTML = list.map(s => `
      <article class="svc-card reveal in" data-service="${s.name}" role="button" tabindex="0" aria-label="Enquire about ${s.name}">
        <div class="svc-media">
          <img src="${s.img}" alt="${s.name}" loading="lazy">
        </div>
        <div class="svc-body">
          <div>
            <h3>${s.name}</h3>
            <p>${s.desc}</p>
            <span class="svc-price-tag">Starting ${s.price}</span>
          </div>
          <span class="svc-arrow" aria-hidden="true">${ARROW_SVG}</span>
        </div>
      </article>
    `).join('');

    toggleSvcBtn.innerHTML = showAllServices
      ? `Show Featured Services`
      : `View All ${SERVICES.length} Services <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>`;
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

  renderServices();

  /* ---------------- Packages ---------------- */
  const pkgCards = $('#pkgCards');
  const pkgTabs = $$('.pkg-tab');
  let activePkgGroup = 'celebrations';

  function renderPackages() {
    const list = PACKAGES[activePkgGroup];
    pkgCards.innerHTML = list.map(p => `
      <div class="pkg-card${p.popular ? ' popular' : ''}">
        ${p.popular ? '<span class="pkg-badge">Most Popular</span>' : ''}
        <h3>${p.name}</h3>
        <div class="pkg-price">${p.price}</div>
        <span class="pkg-onwards">${p.sub}</span>
        <ul class="pkg-list">
          ${p.features.map(f => `<li>${CHECK_SVG}<span>${f}</span></li>`).join('')}
        </ul>
        <button class="btn ${p.popular ? 'btn-gold' : 'btn-outline'} btn-sm btn-block" type="button" data-pkg="${p.name} (${p.price})">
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

  renderPackages();

  /* ---------------- Gallery & Lightbox ---------------- */
  const galleryGrid = $('#galleryGrid');
  const galleryFilters = $('#galleryFilters');
  const toggleGalleryBtn = $('#toggleGalleryBtn');
  let galleryExpanded = false;
  let galleryCat = 'all';
  let currentVisiblePhotos = [];
  let lbIndex = 0;

  function renderGallery() {
    const base = galleryExpanded ? GALLERY : GALLERY.filter(p => p.featured);
    currentVisiblePhotos = (galleryExpanded && galleryCat !== 'all')
      ? base.filter(p => p.cat === galleryCat)
      : base;

    galleryGrid.classList.toggle('expanded', galleryExpanded);
    galleryFilters.classList.toggle('show', galleryExpanded);

    galleryGrid.innerHTML = currentVisiblePhotos.map((p, i) => `
      <div class="gal-item" data-index="${i}" role="button" tabindex="0" aria-label="Open photo: ${p.alt}">
        <img src="${p.src}" alt="${p.alt}" loading="lazy">
        <span class="gal-cap">${p.alt}</span>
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

  renderGallery();

  /* ---------------- Testimonials Carousel ---------------- */
  const testText = $('#testText');
  const testName = $('#testName');
  const testMeta = $('#testMeta');
  const testAvatar = $('#testAvatar');
  const testDots = $('#testDots');
  let revIdx = 0;
  let revTimer;

  function renderReview(idx) {
    revIdx = (idx + REVIEWS.length) % REVIEWS.length;
    const r = REVIEWS[revIdx];
    testText.textContent = r.quote;
    testName.textContent = r.name;
    testMeta.textContent = r.meta;
    testAvatar.textContent = r.initials;
    testDots.innerHTML = REVIEWS.map((_, i) =>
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

  renderReview(0);
  restartReviewTimer();

  /* ---------------- FAQ Accordion ---------------- */
  const faqList = $('#faqList');
  faqList.innerHTML = FAQS.map((f, i) => `
    <div class="faq-item${i === 0 ? ' open' : ''}">
      <button class="faq-q" type="button" aria-expanded="${i === 0}">
        <span>${f.q}</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div class="faq-a" style="${i === 0 ? 'max-height:220px' : ''}">
        <div class="faq-a-inner">${f.a}</div>
      </div>
    </div>
  `).join('');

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

  /* ---------------- Enquiry Modal & Lead Saving ---------------- */
  const enqModal = $('#enqModal');
  const enqForm = $('#enqForm');
  const enqFormWrap = $('#enqFormWrap');
  const enqSuccess = $('#enqSuccess');
  const fEvent = $('#fEvent');
  const fDate = $('#fDate');

  // Populate event dropdown
  const options = SERVICES.map(s => `<option value="${s.name}">${s.name}</option>`).join('') +
    `<option value="Essential (₹4,999)">Package: Essential (₹4,999)</option>
     <option value="Celebration (₹45,000)">Package: Celebration (₹45,000)</option>
     <option value="Royal (₹1,25,000)">Package: Royal (₹1,25,000)</option>
     <option value="Silver Wedding (Price on Request)">Package: Silver Wedding</option>
     <option value="Gold Wedding (₹6,00,000)">Package: Gold Wedding (₹6,00,000)</option>
     <option value="Platinum Wedding (₹10,00,000)">Package: Platinum Wedding (₹10,00,000)</option>
     <option value="Other / Custom">Other / Custom Event</option>`;
  fEvent.innerHTML = `<option value="">Select event or package</option>${options}`;

  // Set default min date to today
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

  enqForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const lead = {
      name: $('#fName').value.trim(),
      phone: $('#fPhone').value.trim(),
      event: fEvent.value,
      date: fDate.value,
      notes: $('#fNotes').value.trim(),
      at: new Date().toISOString(),
    };

    try {
      const saved = JSON.parse(localStorage.getItem('pg_leads') || '[]');
      saved.push(lead);
      localStorage.setItem('pg_leads', JSON.stringify(saved));
    } catch (_) {}

    const lines = [
      'Hello Phoolghar! I would like to enquire about an event:',
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Event/Package: ${lead.event}`,
      `Event Date: ${lead.date}`,
    ];
    if (lead.notes) lines.push(`Notes: ${lead.notes}`);
    lines.push('Please share a customised quotation.');

    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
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

  const LEGAL_TEXT = {
    privacy: {
      title: 'Privacy Policy',
      body: 'Phoolghar respects your privacy. Enquiry details submitted on this website (name, phone number, event type and date) are stored locally in your browser to pre-fill your WhatsApp consultation and support our internal admin tracker. We never sell or share your personal details with third parties.',
    },
    terms: {
      title: 'Terms & Conditions',
      body: 'Indicative starting prices are subject to event size, venue, floral availability, and customization. Bookings are confirmed upon receipt of a 20% advance, 60% is due 7 days before production begins, and the remaining 20% is payable after setup completion via UPI, Bank Transfer, or Cash.',
    },
  };

  $$('[data-legal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const data = LEGAL_TEXT[btn.dataset.legal];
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
