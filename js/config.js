/* ==========================================================================
   Phoolghar — Shared Config, CMS Store & Firestore Sync Layer
   Single source of truth used by BOTH index.html and admin.html
   ========================================================================== */

(function (global) {
  'use strict';

  const FS_BASE = 'https://firestore.googleapis.com/v1/projects/klinixy-68521/databases/(default)/documents';
  const FS_LEADS = FS_BASE + '/phoolgharLeads';
  const FS_CONFIG_DOC = FS_BASE + '/phoolgharConfig/main';

  const STORAGE_KEYS = {
    leads: 'pg_leads',
    config: 'pg_site_config',
    settings: 'pg_settings',
    pass: 'pg_admin_pass',
  };

  const DEFAULT_PASS = 'phoolghar@2026';

  const DEFAULT_CONFIG = {
    business: {
      name: 'Phoolghar',
      tagline: 'Weddings • Events • Decor',
      phone1: '+91 97700 83866',
      phone2: '+91 70007 71928',
      waNumber: '919770083866',
      email: 'abhiiishek143@gmail.com',
      insta: '@phoolghar.co',
      instaUrl: 'https://www.instagram.com/phoolghar.co',
      reelUrl: 'https://www.instagram.com/reel/CnWarNdBCN1/',
      address: 'Adawal, Jagdalpur, Bastar, CG',
      serviceArea: 'Jagdalpur, Raipur, Chhattisgarh & Destination India',
      paymentTerms: '20% advance · 60% 7 days prior · 20% after setup (UPI / Bank / Cash)',
    },
    hero: {
      eyebrow: 'Event Planning & Decoration',
      titleLine1: 'Weddings & Celebrations,',
      titleLine2: 'Beautifully Handled.',
      subtitle: 'End-to-end event planning, decor and production — from haldi and mehndi to grand weddings and receptions.',
      stat1Val: '100+',
      stat1Label: 'Events Done',
      stat2Val: '5+',
      stat2Label: 'Years of Experience',
      stat3Val: '500+',
      stat3Label: 'Happy Guests',
    },
    services: [
      { id: 'svc-wedding', name: 'Wedding Planning', desc: 'Complete wedding planning & execution.', price: '₹1,10,000', img: 'img/service-wedding-luxury.jpg', featured: true },
      { id: 'svc-haldi', name: 'Haldi Ceremony', desc: 'Vibrant, traditional & fun setups.', price: '₹45,000', img: 'img/haldi-ceremony.webp', featured: true },
      { id: 'svc-mehndi', name: 'Mehndi Ceremony', desc: 'Colorful decor with a modern touch.', price: '₹45,000', img: 'img/canopy-seating.webp', featured: true },
      { id: 'svc-bday', name: 'Birthday Decoration', desc: 'Themed & personalized birthday setups.', price: '₹4,999', img: 'img/service-birthday-luxury.jpg', featured: true },
      { id: 'svc-anniv', name: 'Anniversary Decoration', desc: 'Romantic floral & candlelight styling.', price: '₹4,999', img: 'img/heart-roses.webp', featured: false },
      { id: 'svc-baby', name: 'Baby Shower / God Bharai', desc: 'Warm pastel themes for little beginnings.', price: '₹7,999', img: 'img/baby-shower.webp', featured: false },
      { id: 'svc-eng', name: 'Engagement Decoration', desc: 'Statement floral rings & couple stage.', price: '₹30,000', img: 'img/heart-floral.webp', featured: false },
      { id: 'svc-sangeet', name: 'Sangeet Decoration', desc: 'Lights, dance floor & grand stage production.', price: '₹60,000', img: 'img/garba-canopy.webp', featured: false },
      { id: 'svc-corp', name: 'Corporate Events', desc: 'Professional stage, branding & venue setup.', price: '₹9,999', img: 'img/stage-concert.webp', featured: false },
      { id: 'svc-ganesh', name: 'Ganesh & Durga Pandal', desc: 'Grand festive Ganesh & Durga pandals with floral artistry.', price: '₹1,50,000', img: 'img/ganesh-pandal.webp', featured: false },
      { id: 'svc-dest', name: 'Destination Weddings', desc: 'End-to-end luxury production across India.', price: '₹9,99,999', img: 'img/elephant-entrance.webp', featured: false },
    ],
    packages: {
      celebrations: [
        { id: 'pkg-ess', name: 'Essential', price: '₹4,999', sub: 'Onwards', popular: false, features: ['Themed Decoration', 'Basic Setup & Backdrop', 'Lighting & Ambience', 'On-ground Support'] },
        { id: 'pkg-cel', name: 'Celebration', price: '₹45,000', sub: 'Onwards', popular: true, features: ['Customized Theme & Decor', 'Complete Event Setup', 'Lighting, Floral & Styling', 'On-site Coordination Team'] },
        { id: 'pkg-roy', name: 'Royal', price: '₹1,25,000', sub: 'Onwards', popular: false, features: ['End-to-End Event Planning', 'Premium Decor & Florals', 'Stage, Seating & Guest Setup', 'Dedicated Event Manager'] },
      ],
      weddings: [
        { id: 'pkg-wsil', name: 'Silver Wedding', price: 'Price on Request', sub: 'Custom Quote', popular: false, features: ['Haldi · Mehndi · Sangeet · Reception', 'Tent, Stage & Mandap Decor', 'DJ Setup & Lighting', 'Guest Seating Arrangement'] },
        { id: 'pkg-wgol', name: 'Gold Wedding', price: '₹6,00,000', sub: 'Onwards', popular: true, features: ['Everything in Silver Wedding', 'Couple Entry + SFX Effects', '200+ Luxury Guest Seating', 'Anchor / Host & Premium DJ'] },
        { id: 'pkg-wpla', name: 'Platinum Wedding', price: '₹10,00,000', sub: 'Onwards', popular: false, features: ['Everything in Gold Wedding', 'Baraat on Wheels & Makeup Artist', '500+ Luxury Guest Seating', 'Complete End-to-End Production'] },
      ],
    },
    reviews: [
      { id: 'rev-1', quote: '“Best floral work was done for my wedding event by you guys. The decor, coordination and attention to detail were just perfect!”', name: 'Rajbeer Shrivastava', meta: 'Wedding · Jagdalpur', initials: 'RS' },
      { id: 'rev-2', quote: '“Bahut hi pyaara decoration — jitna expected tha, usse bhi accha. Our whole family couldn’t stop praising the stage and lighting.”', name: 'Gautam Dewangan', meta: 'Wedding Reception · Bastar', initials: 'GD' },
      { id: 'rev-3', quote: '“Top notch services from enquiry to final execution. Stress-free planning and gorgeous floral setups right on time.”', name: 'Kanchi Guru', meta: 'Celebration · Jagdalpur', initials: 'KG' },
      { id: 'rev-4', quote: '“Phoolghar transformed our venue into a dream celebration. Every corner felt thoughtful, warm and beautifully curated.”', name: 'Ritika & Arjun', meta: 'Haldi & Wedding · Raipur', initials: 'RA' },
    ],
    faqs: [
      { id: 'faq-1', q: 'Do you provide end-to-end event planning?', a: 'Yes! From concept design, florals, lighting, stage & mandap production to guest seating, anchors, DJs and on-ground coordination — we handle everything end-to-end.' },
      { id: 'faq-2', q: 'Can you customize the decor and theme?', a: 'Absolutely. Every event is tailored to your colors, theme, venue size and budget. Share inspiration photos or try our 3D Stage Designer and we will build a custom plan.' },
      { id: 'faq-3', q: 'Do you handle small events like birthdays?', a: 'Yes! Intimate birthdays, anniversaries and baby showers start at just ₹4,999 onwards, with the same care and finish we bring to grand weddings.' },
      { id: 'faq-4', q: 'Which locations do you operate in?', a: 'We are based in Adawal, Jagdalpur (Bastar, Chhattisgarh) and serve Jagdalpur, Raipur, across Chhattisgarh, and destination weddings across India.' },
      { id: 'faq-5', q: 'How early should we book?', a: 'For weddings we recommend booking 2–3 months ahead (peak season dates fill fast). Small celebrations can be booked 1–2 weeks in advance. Payment terms: 20% advance, 60% 7 days prior, 20% after setup.' },
    ],
    gallery: [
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
    ],
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.config) || 'null');
      if (!saved || typeof saved !== 'object') return clone(DEFAULT_CONFIG);
      return {
        business: Object.assign(clone(DEFAULT_CONFIG.business), saved.business || {}),
        hero: Object.assign(clone(DEFAULT_CONFIG.hero), saved.hero || {}),
        services: Array.isArray(saved.services) && saved.services.length ? saved.services : clone(DEFAULT_CONFIG.services),
        packages: {
          celebrations: saved.packages && Array.isArray(saved.packages.celebrations) ? saved.packages.celebrations : clone(DEFAULT_CONFIG.packages.celebrations),
          weddings: saved.packages && Array.isArray(saved.packages.weddings) ? saved.packages.weddings : clone(DEFAULT_CONFIG.packages.weddings),
        },
        reviews: Array.isArray(saved.reviews) && saved.reviews.length ? saved.reviews : clone(DEFAULT_CONFIG.reviews),
        faqs: Array.isArray(saved.faqs) && saved.faqs.length ? saved.faqs : clone(DEFAULT_CONFIG.faqs),
        gallery: Array.isArray(saved.gallery) && saved.gallery.length ? saved.gallery : clone(DEFAULT_CONFIG.gallery),
      };
    } catch (_) {
      return clone(DEFAULT_CONFIG);
    }
  }

  function saveConfigLocal(cfg) {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(cfg));
  }

  function resetConfigLocal() {
    localStorage.removeItem(STORAGE_KEYS.config);
    return clone(DEFAULT_CONFIG);
  }

  /* Optional Firestore config sync (graceful if rules disallow write) */
  async function saveConfigRemote(cfg) {
    try {
      const res = await fetch(FS_CONFIG_DOC, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            json: { stringValue: JSON.stringify(cfg) },
            updatedAt: { stringValue: new Date().toISOString() },
          },
        }),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function loadConfigRemote() {
    try {
      const res = await fetch(FS_CONFIG_DOC);
      if (!res.ok) return null;
      const doc = await res.json();
      const raw = doc && doc.fields && doc.fields.json && doc.fields.json.stringValue;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      saveConfigLocal(parsed);
      return getConfig();
    } catch (_) {
      return null;
    }
  }

  /* ---------------- Leads Helpers ---------------- */
  function fv(f, k) {
    if (!f || !f[k]) return '';
    return f[k].stringValue !== undefined ? f[k].stringValue : (f[k].integerValue !== undefined ? f[k].integerValue : '');
  }

  function normalizeLead(l) {
    const created = (l.created || l.at || l.createdAt || new Date().toISOString()).slice(0, 10);
    return {
      _id: l._id || '',
      name: String(l.name || '').trim(),
      phone: String(l.phone || '').trim(),
      event: String(l.event || 'Custom Event').split(' / ')[0].trim(),
      date: String(l.date || '').slice(0, 10),
      city: String(l.city || '').trim(),
      budget: Number(l.budget) || 0,
      status: ['New', 'Called', 'Quoted', 'Booked', 'Lost'].includes(l.status) ? l.status : 'New',
      notes: String(l.notes || l.message || '').trim(),
      created: created,
      source: l.source || (l._id ? 'Firestore' : 'Local'),
    };
  }

  function getLocalLeads() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.leads) || '[]');
      return Array.isArray(arr) ? arr.map(normalizeLead).filter(l => l.name || l.phone) : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalLeads(arr) {
    const localOnly = arr.filter(l => !l._id);
    localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(localOnly));
  }

  function toFirestoreFields(lead) {
    return {
      name: { stringValue: String(lead.name || '') },
      phone: { stringValue: String(lead.phone || '') },
      event: { stringValue: String(lead.event || '') },
      date: { stringValue: String(lead.date || '') },
      city: { stringValue: String(lead.city || '') },
      message: { stringValue: String(lead.notes || lead.message || '') },
      budget: { integerValue: String(Math.round(Number(lead.budget) || 0)) },
      status: { stringValue: String(lead.status || 'New') },
      createdAt: { stringValue: lead.createdAt || lead.at || new Date().toISOString() },
    };
  }

  async function fetchRemoteLeads() {
    const res = await fetch(FS_LEADS + '?pageSize=200');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    return (json.documents || []).map(d => {
      const f = d.fields || {};
      return normalizeLead({
        _id: d.name.split('/').pop(),
        name: fv(f, 'name'),
        phone: fv(f, 'phone'),
        event: fv(f, 'event'),
        date: fv(f, 'date'),
        city: fv(f, 'city'),
        notes: fv(f, 'message'),
        budget: fv(f, 'budget'),
        status: fv(f, 'status'),
        created: fv(f, 'createdAt'),
        source: 'Firestore',
      });
    }).filter(l => l.name || l.phone);
  }

  async function createRemoteLead(lead) {
    try {
      const res = await fetch(FS_LEADS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: toFirestoreFields(lead) }),
      });
      if (!res.ok) return null;
      const doc = await res.json();
      return doc && doc.name ? doc.name.split('/').pop() : null;
    } catch (_) {
      return null;
    }
  }

  async function patchRemoteLead(id, lead) {
    if (!id) return false;
    try {
      const fields = toFirestoreFields(lead);
      const mask = Object.keys(fields).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');
      const res = await fetch(FS_LEADS + '/' + id + '?' + mask, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields }),
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function deleteRemoteLead(id) {
    if (!id) return false;
    try {
      const res = await fetch(FS_LEADS + '/' + id, { method: 'DELETE' });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  function getAdminPass() {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}');
      return localStorage.getItem(STORAGE_KEYS.pass) || s.pass || DEFAULT_PASS;
    } catch (_) {
      return DEFAULT_PASS;
    }
  }

  function setAdminPass(newPass) {
    if (!newPass) return;
    localStorage.setItem(STORAGE_KEYS.pass, newPass);
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}');
      s.pass = newPass;
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(s));
    } catch (_) {}
  }

  global.PG = {
    DEFAULT_CONFIG,
    DEFAULT_PASS,
    STORAGE_KEYS,
    FS_LEADS,
    clone,
    getConfig,
    saveConfigLocal,
    resetConfigLocal,
    saveConfigRemote,
    loadConfigRemote,
    normalizeLead,
    getLocalLeads,
    saveLocalLeads,
    fetchRemoteLeads,
    createRemoteLead,
    patchRemoteLead,
    deleteRemoteLead,
    getAdminPass,
    setAdminPass,
  };
})(window);
