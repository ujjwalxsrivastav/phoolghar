/* ==========================================================================
   Phoolghar Event Studio — Luxury Event Catalog (Zero Pricing)
   Rich colors, real PBR textures, 28 event assets & curated templates
   ========================================================================== */

(function (global) {
  'use strict';

  const EVENT_TYPES = [
    { id: 'wedding', name: 'Royal Wedding', desc: 'Mandap, stage, baraat entry & grand dining', theme: 'ivory-gold', time: 'evening', icon: '👑', tag: 'Most Popular' },
    { id: 'reception', name: 'Reception Gala', desc: 'Statement stage, chandeliers, VIP lounge & dance floor', theme: 'midnight-gold', time: 'night', icon: '✨', tag: 'Evening Glamour' },
    { id: 'haldi', name: 'Haldi Ceremony', desc: 'Sunlit marigold drapes, low seating & floral backdrop', theme: 'marigold-haldi', time: 'day', icon: '🌼', tag: 'Daytime Vibrant' },
    { id: 'mehndi', name: 'Mehndi Lounge', desc: 'Pastel canopy, boho cushions, selfie wall & live bar', theme: 'emerald-sage', time: 'day', icon: '🌿', tag: 'Garden Chic' },
    { id: 'sangeet', name: 'Sangeet Night', desc: 'LED wall, DJ booth, dance floor & truss lighting', theme: 'midnight-gold', time: 'night', icon: '🎶', tag: 'High Energy' },
    { id: 'engagement', name: 'Engagement', desc: 'Floral heart arch, couple stage & cocktail tables', theme: 'blush-rose', time: 'evening', icon: '💍', tag: 'Romantic' },
    { id: 'birthday', name: 'Luxury Birthday', desc: 'Designer backdrop, cake table, lounge & lighting', theme: 'blush-rose', time: 'evening', icon: '🎂', tag: 'Celebration' },
    { id: 'corporate', name: 'Corporate Event', desc: 'Wide LED stage, theater seating & branding wall', theme: 'ivory-gold', time: 'evening', icon: '🏛️', tag: 'Professional' },
  ];

  const VENUES = [
    { id: 'garden', name: 'Boutique Garden', w: 40, d: 60, surface: 'lawn', wallH: 3.5, desc: 'Intimate outdoor ceremonies & gatherings', guests: 100 },
    { id: 'lawn', name: 'Grand Wedding Lawn', w: 80, d: 100, surface: 'lawn', wallH: 5, desc: 'Spacious lawns for full weddings & receptions', guests: 300 },
    { id: 'hall', name: 'Luxury Banquet Hall', w: 60, d: 80, surface: 'marble-white', wallH: 14, desc: 'Indoor air-conditioned elegance', guests: 250 },
    { id: 'farmhouse', name: 'Estate Farmhouse', w: 100, d: 120, surface: 'lawn', wallH: 4.5, desc: 'Multi-zone destination celebrations', guests: 500 },
    { id: 'rooftop', name: 'Terrace / Rooftop', w: 50, d: 70, surface: 'slate', wallH: 3.8, desc: 'Cocktail evenings & intimate parties', guests: 150 },
  ];

  const SURFACES = [
    { id: 'lawn', name: 'Lush Lawn', color: 0x5c7d4d, texture: null, wall: 0x3b5332 },
    { id: 'marble-white', name: 'White Marble', color: 0xf0ece5, texture: 'planner/textures/floor-marble-white.webp', wall: 0xe2dad0 },
    { id: 'oak', name: 'Light Oak', color: 0xcab08c, texture: 'planner/textures/floor-light-oak.webp', wall: 0xded5c8 },
    { id: 'carpet-beige', name: 'Beige Carpet', color: 0xd8cbb8, texture: 'planner/textures/floor-carpet-beige.webp', wall: 0xe6ddd0 },
    { id: 'marble-dark', name: 'Dark Marble', color: 0x3b3d42, texture: 'planner/textures/floor-marble-dark.webp', wall: 0x2c2e33 },
    { id: 'slate', name: 'Slate Stone', color: 0x62666c, texture: 'planner/textures/floor-slate.webp', wall: 0x45484e },
  ];

  const THEMES = [
    { id: 'ivory-gold', name: 'Ivory & Gold', primary: 0xfaf5eb, accent: 0xb08b43, floral: 0xf3d8d2, secondary: 0x222c40, swatch: ['#FAF5EB', '#B08B43', '#222C40'] },
    { id: 'blush-rose', name: 'Blush Rose', primary: 0xfcf2f4, accent: 0xc97b84, floral: 0xf4b6c2, secondary: 0xb8964c, swatch: ['#FCF2F4', '#C97B84', '#B8964C'] },
    { id: 'royal-maroon', name: 'Royal Maroon', primary: 0xf6efe6, accent: 0x7b1e2b, floral: 0xd9a84e, secondary: 0x52121b, swatch: ['#7B1E2B', '#D9A84E', '#F6EFE6'] },
    { id: 'marigold-haldi', name: 'Marigold Haldi', primary: 0xfef8e6, accent: 0xe09a1e, floral: 0xf4c430, secondary: 0xd96b27, swatch: ['#F4C430', '#E09A1E', '#D96B27'] },
    { id: 'emerald-sage', name: 'Emerald Sage', primary: 0xf4f6f1, accent: 0x3f6b56, floral: 0xe9d8c4, secondary: 0xb08b43, swatch: ['#3F6B56', '#B08B43', '#F4F6F1'] },
    { id: 'midnight-gold', name: 'Midnight Gold', primary: 0x252e44, accent: 0xd0a952, floral: 0xe6dcc8, secondary: 0x161c2a, swatch: ['#161C2A', '#D0A952', '#E6DCC8'] },
    { id: 'dusty-lavender', name: 'Lavender Mist', primary: 0xf5f2fa, accent: 0x826aa6, floral: 0xd9cceb, secondary: 0x4b3f66, swatch: ['#F5F2FA', '#826AA6', '#D9CCEB'] },
    { id: 'terracotta-boho', name: 'Terracotta Boho', primary: 0xf7efe7, accent: 0xb86646, floral: 0xe6c3a8, secondary: 0x5e3b2c, swatch: ['#F7EFE7', '#B86646', '#E6C3A8'] },
  ];

  // Rich luxury color swatches for per-component customization
  const COMPONENT_COLORS = [
    { name: 'Pure Ivory', hex: '#FAF5EB' },
    { name: 'Champagne Gold', hex: '#B8964C' },
    { name: 'Antique Brass', hex: '#8F6D2B' },
    { name: 'Blush Rose', hex: '#D98A95' },
    { name: 'Dusty Pink', hex: '#E9BCC3' },
    { name: 'Royal Maroon', hex: '#7B1E2B' },
    { name: 'Marigold', hex: '#E5A120' },
    { name: 'Terracotta', hex: '#B86646' },
    { name: 'Sage Emerald', hex: '#3F6B56' },
    { name: 'Dusty Blue', hex: '#5D7B9B' },
    { name: 'Midnight Navy', hex: '#1C263B' },
    { name: 'Soft Plum', hex: '#6E4B6E' },
    { name: 'Warm Charcoal', hex: '#3B3D42' },
    { name: 'Pearl White', hex: '#FFFFFF' },
  ];

  // Real PBR textures from planner/textures/ for per-component customization
  const COMPONENT_TEXTURES = [
    { id: 'default', name: 'Smooth Matte', path: null, roughness: 0.65, metalness: 0.06, preview: '#F4EFE6' },
    { id: 'marble-white', name: 'White Marble', path: 'planner/textures/floor-marble-white.webp', roughness: 0.25, metalness: 0.08, preview: '#ECE9E2' },
    { id: 'marble-dark', name: 'Dark Marble', path: 'planner/textures/floor-marble-dark.webp', roughness: 0.22, metalness: 0.12, preview: '#3A3E46' },
    { id: 'oak', name: 'Light Oak', path: 'planner/textures/floor-light-oak.webp', roughness: 0.72, metalness: 0.04, preview: '#CBB18E' },
    { id: 'walnut', name: 'Walnut Wood', path: 'planner/textures/floor-walnut.webp', roughness: 0.66, metalness: 0.06, preview: '#6B4E38' },
    { id: 'carpet', name: 'Velvet Carpet', path: 'planner/textures/floor-carpet-beige.webp', roughness: 0.94, metalness: 0.0, preview: '#D7CBB9' },
    { id: 'stone', name: 'Carved Stone', path: 'planner/textures/stone.webp', roughness: 0.85, metalness: 0.02, preview: '#A8A399' },
    { id: 'brick', name: 'Warm Brick', path: 'planner/textures/exposed-brick.webp', roughness: 0.88, metalness: 0.02, preview: '#9A6B57' },
    { id: 'gold-metal', name: 'Brushed Gold', path: null, roughness: 0.28, metalness: 0.78, preview: 'linear-gradient(135deg,#E2C67E,#9C7A32)' },
    { id: 'glossy', name: 'Glossy Acrylic', path: null, roughness: 0.12, metalness: 0.18, preview: 'linear-gradient(135deg,#FFFFFF,#E5E9F2)' },
  ];

  const CATEGORIES = [
    { id: 'all', name: 'All' },
    { id: 'stages', name: 'Stages & Mandaps' },
    { id: 'seating', name: 'Seating & Lounges' },
    { id: 'dining', name: 'Dining & Tables' },
    { id: 'entrances', name: 'Entrances & Arches' },
    { id: 'backdrops', name: 'Backdrops & LED' },
    { id: 'entertainment', name: 'Dance & DJ' },
    { id: 'catering', name: 'Buffet & Bar' },
    { id: 'decor', name: 'Lighting & Décor' },
    { id: 'utilities', name: 'Utilities' },
  ];

  // Zero prices — includes seating capacity contribution for smart guest planner
  const ASSETS = [
    { id: 'stage', cat: 'stages', name: 'Royal Couple Stage', seats: 0, w: 10, d: 5, h: 5.5, desc: 'Elevated platform, floral pillars & couple sofa', icon: 'stage' },
    { id: 'mandap', cat: 'stages', name: 'Grand Floral Mandap', seats: 0, w: 6, d: 6, h: 5.6, desc: '4-pillar draped mandap with canopy & havan', icon: 'mandap' },
    { id: 'sangeet-stage', cat: 'stages', name: 'Sangeet Concert Stage', seats: 0, w: 11, d: 5.5, h: 6, desc: 'Wide stage with side truss & warm lights', icon: 'stage' },

    { id: 'chairs', cat: 'seating', name: 'Banquet Seating (15)', seats: 15, w: 6, d: 4.5, h: 1.5, desc: '3 rows × 5 dressed chairs with sashes', icon: 'chairs' },
    { id: 'sofa', cat: 'seating', name: 'VIP Sofa Lounge', seats: 5, w: 5.5, d: 3.5, h: 1.6, desc: '3-seater sofa, 2 armchairs & coffee table', icon: 'sofa' },
    { id: 'maharaja-lounge', cat: 'seating', name: 'Maharaja Diwan Set', seats: 6, w: 5.2, d: 4, h: 1.8, desc: 'Low royal seating with bolsters & rug', icon: 'sofa' },

    { id: 'table', cat: 'dining', name: 'Round Dining Table', seats: 6, w: 3.6, d: 3.6, h: 1.5, desc: '6-seater table with floral centerpiece', icon: 'table' },
    { id: 'long-table', cat: 'dining', name: 'Royal Banquet Table', seats: 10, w: 7, d: 2.8, h: 1.5, desc: 'Long 10-seater family table & runners', icon: 'longtable' },
    { id: 'cocktail', cat: 'dining', name: 'Cocktail Highboys (2)', seats: 4, w: 3.6, d: 1.8, h: 1.8, desc: 'Pair of tall draped cocktail tables', icon: 'cocktail' },
    { id: 'cake-table', cat: 'dining', name: 'Cake & Dessert Table', seats: 0, w: 3.2, d: 1.8, h: 1.4, desc: 'Styled dessert plinth with tiered cake', icon: 'table' },

    { id: 'gate', cat: 'entrances', name: 'Grand Entry Gate', seats: 0, w: 7, d: 1.8, h: 5.6, desc: 'Architectural welcome arch with florals', icon: 'gate' },
    { id: 'floral-arch', cat: 'entrances', name: 'Floral Aisle Arch', seats: 0, w: 4.5, d: 1.2, h: 4.2, desc: 'Delicate curved floral arch for entries', icon: 'arch' },
    { id: 'elephant-entry', cat: 'entrances', name: 'Floral Elephant Entry', seats: 0, w: 5.5, d: 2.2, h: 3.4, desc: 'Signature twin floral elephant welcome pair', icon: 'elephant' },
    { id: 'aisle-carpet', cat: 'entrances', name: 'Walkway Runner', seats: 0, w: 3, d: 10, h: 0.15, desc: 'Plush entrance runner with floral lamps', icon: 'carpet' },
    { id: 'mirror-aisle', cat: 'entrances', name: 'Mirror Aisle Floor', seats: 0, w: 3.2, d: 10, h: 0.12, desc: 'Reflective luxury glass wedding walkway', icon: 'carpet' },

    { id: 'led-wall', cat: 'backdrops', name: 'LED Video Wall', seats: 0, w: 7.5, d: 1.2, h: 4.2, desc: 'High-brightness backdrop screen with frame', icon: 'led' },
    { id: 'photo', cat: 'backdrops', name: 'Floral Photo Booth', seats: 0, w: 4.5, d: 1.2, h: 3.4, desc: 'Lush floral selfie wall with spotlight', icon: 'backdrop' },
    { id: 'arch-backdrop', cat: 'backdrops', name: 'Layered Arch Backdrop', seats: 0, w: 5.2, d: 1.2, h: 3.8, desc: 'Modern editorial arch photo wall', icon: 'backdrop' },
    { id: 'floral-curtain', cat: 'backdrops', name: 'Hanging Floral Curtain', seats: 0, w: 6, d: 0.8, h: 4.2, desc: 'Cascading jasmine & rose backdrop drape', icon: 'canopy' },
    { id: 'welcome-easel', cat: 'backdrops', name: 'Welcome Easel Sign', seats: 0, w: 1.6, d: 1.2, h: 2.4, desc: 'Gold easel frame for welcome signage', icon: 'backdrop' },
    { id: 'neon-frame', cat: 'backdrops', name: 'Neon Ring Backdrop', seats: 0, w: 4.2, d: 1, h: 3.8, desc: 'Glowing circular ring with floral base', icon: 'arch' },

    { id: 'dance', cat: 'entertainment', name: 'LED Dance Floor', seats: 0, w: 6.5, d: 6.5, h: 0.25, desc: 'Illuminated modular acrylic dance floor', icon: 'dance' },
    { id: 'dj', cat: 'entertainment', name: 'DJ Booth & Sound Rig', seats: 0, w: 5.2, d: 2, h: 3.4, desc: 'Designer console, dual speakers & light bar', icon: 'dj' },

    { id: 'food', cat: 'catering', name: 'Buffet Counter Set', seats: 0, w: 7.2, d: 1.8, h: 1.6, desc: '3-unit chafing counter with floral risers', icon: 'buffet' },
    { id: 'bar', cat: 'catering', name: 'Luxury Mocktail Bar', seats: 0, w: 5.4, d: 2.2, h: 3.2, desc: 'Backlit bar counter with overhead canopy', icon: 'bar' },
    { id: 'welcome-desk', cat: 'catering', name: 'Welcome & Drink Desk', seats: 0, w: 3.6, d: 1.6, h: 1.5, desc: 'Hospitality desk with floral urns', icon: 'buffet' },

    { id: 'lights', cat: 'decor', name: 'Warm Pole Lights (2)', seats: 0, w: 3.4, d: 1, h: 4.8, desc: 'Architectural warm lantern light poles', icon: 'light' },
    { id: 'canopy', cat: 'decor', name: 'Ceiling Fairy Canopy', seats: 0, w: 10, d: 10, h: 5.8, desc: 'Overhead draped fabric & warm string lights', icon: 'canopy' },
    { id: 'chandelier', cat: 'decor', name: 'Crystal Chandelier', seats: 0, w: 2.4, d: 2.4, h: 5.8, desc: 'Suspended gold frame crystal chandelier', icon: 'chandelier' },
    { id: 'flowers', cat: 'decor', name: 'Floral Urn Pedestal', seats: 0, w: 1.6, d: 1.6, h: 2.6, desc: 'Classical urn with lush rose mound', icon: 'plant' },
    { id: 'plants', cat: 'decor', name: 'Palm Planter Cluster', seats: 0, w: 2.2, d: 2.2, h: 3.2, desc: 'Natural tropical palms in luxury planters', icon: 'plant' },
    { id: 'lantern-cluster', cat: 'decor', name: 'Brass Lantern Cluster', seats: 0, w: 2, d: 2, h: 2.2, desc: 'Glowing cluster of floor brass lanterns', icon: 'light' },
    { id: 'fountain', cat: 'decor', name: 'Centerpiece Fountain', seats: 0, w: 3.2, d: 3.2, h: 2.4, desc: 'Tiered luxury courtyard water fountain', icon: 'chandelier' },

    { id: 'tent-utility', cat: 'utilities', name: 'Bridal / Green Room', seats: 0, w: 4.5, d: 4.5, h: 3.2, desc: 'Draped enclosed prep & utility tent', icon: 'utility' },
    { id: 'washroom-screen', cat: 'utilities', name: 'Privacy Utility Screen', seats: 0, w: 5, d: 0.6, h: 3, desc: 'Floral-dressed screen for backstage areas', icon: 'utility' },
  ];

  const TEMPLATES = [
    {
      id: 'royal-wedding',
      name: 'Royal Wedding',
      desc: 'Stage, Mandap, Entry Gate, Seating, Dining & Canopy',
      venueId: 'lawn',
      themeId: 'ivory-gold',
      time: 'evening',
      items: [
        { id: 'stage', x: -8, z: -13, rot: 0 },
        { id: 'mandap', x: 9, z: -12, rot: 0 },
        { id: 'canopy', x: 0, z: -2, rot: 0 },
        { id: 'aisle-carpet', x: 0, z: 7, rot: 0 },
        { id: 'gate', x: 0, z: 16, rot: 0 },
        { id: 'chairs', x: -7, z: -1, rot: 0 },
        { id: 'chairs', x: 7, z: -1, rot: 0 },
        { id: 'table', x: -10, z: 8, rot: 0 },
        { id: 'table', x: 10, z: 8, rot: 0 },
        { id: 'food', x: 11, z: 2, rot: -Math.PI / 2 },
        { id: 'flowers', x: -3.5, z: 15, rot: 0 },
        { id: 'flowers', x: 3.5, z: 15, rot: 0 },
        { id: 'lights', x: -13, z: -6, rot: 0 },
        { id: 'lights', x: 13, z: -6, rot: 0 },
      ],
    },
    {
      id: 'intimate-haldi',
      name: 'Sunlit Haldi',
      desc: 'Marigold canopy, low diwan lounge, photo wall & buffet',
      venueId: 'garden',
      themeId: 'marigold-haldi',
      time: 'day',
      items: [
        { id: 'arch-backdrop', x: 0, z: -8, rot: 0 },
        { id: 'maharaja-lounge', x: 0, z: -3.5, rot: 0 },
        { id: 'canopy', x: 0, z: 0, rot: 0 },
        { id: 'table', x: -5, z: 3, rot: 0 },
        { id: 'table', x: 5, z: 3, rot: 0 },
        { id: 'floral-arch', x: 0, z: 9.5, rot: 0 },
        { id: 'food', x: 5.5, z: -4, rot: -Math.PI / 2 },
        { id: 'plants', x: -6, z: -7, rot: 0 },
        { id: 'plants', x: 6, z: -7, rot: 0 },
      ],
    },
    {
      id: 'sangeet-night',
      name: 'Sangeet Night',
      desc: 'Concert stage, LED wall, dance floor, DJ & cocktail bar',
      venueId: 'hall',
      themeId: 'midnight-gold',
      time: 'night',
      items: [
        { id: 'sangeet-stage', x: 0, z: -11.5, rot: 0 },
        { id: 'led-wall', x: 0, z: -13.8, rot: 0 },
        { id: 'dance', x: 0, z: -3, rot: 0 },
        { id: 'dj', x: -8.5, z: -7, rot: Math.PI / 4 },
        { id: 'bar', x: 8.5, z: -2, rot: -Math.PI / 2 },
        { id: 'sofa', x: -7.5, z: 4, rot: Math.PI / 2 },
        { id: 'sofa', x: 7.5, z: 4, rot: -Math.PI / 2 },
        { id: 'cocktail', x: -4.5, z: 9, rot: 0 },
        { id: 'cocktail', x: 4.5, z: 9, rot: 0 },
        { id: 'chandelier', x: 0, z: -3, rot: 0 },
        { id: 'lights', x: -9, z: -11, rot: 0 },
        { id: 'lights', x: 9, z: -11, rot: 0 },
      ],
    },
    {
      id: 'grand-reception',
      name: 'Grand Reception',
      desc: 'Ivory couple stage, VIP lounges, long dining & chandeliers',
      venueId: 'hall',
      themeId: 'blush-rose',
      time: 'evening',
      items: [
        { id: 'stage', x: 0, z: -11.5, rot: 0 },
        { id: 'chandelier', x: 0, z: -2, rot: 0 },
        { id: 'aisle-carpet', x: 0, z: 3, rot: 0 },
        { id: 'long-table', x: -6.5, z: -1, rot: Math.PI / 2 },
        { id: 'long-table', x: 6.5, z: -1, rot: Math.PI / 2 },
        { id: 'table', x: -6.5, z: 8, rot: 0 },
        { id: 'table', x: 6.5, z: 8, rot: 0 },
        { id: 'photo', x: -7.5, z: 13.5, rot: 0 },
        { id: 'floral-arch', x: 0, z: 14, rot: 0 },
        { id: 'welcome-desk', x: 6.5, z: 13.5, rot: 0 },
      ],
    },
    {
      id: 'luxury-birthday',
      name: 'Luxury Birthday',
      desc: 'Layered backdrop, cake table, VIP lounge & warm lights',
      venueId: 'rooftop',
      themeId: 'blush-rose',
      time: 'evening',
      items: [
        { id: 'arch-backdrop', x: 0, z: -9, rot: 0 },
        { id: 'cake-table', x: 0, z: -6.2, rot: 0 },
        { id: 'sofa', x: -6, z: 0, rot: Math.PI / 2 },
        { id: 'sofa', x: 6, z: 0, rot: -Math.PI / 2 },
        { id: 'cocktail', x: 0, z: 2, rot: 0 },
        { id: 'bar', x: 5.5, z: 8, rot: -Math.PI / 2 },
        { id: 'photo', x: -6, z: 8, rot: 0 },
        { id: 'lights', x: -8, z: -8, rot: 0 },
        { id: 'lights', x: 8, z: -8, rot: 0 },
      ],
    },
    {
      id: 'blank',
      name: 'Blank Canvas',
      desc: 'Start with a clean venue and place every piece yourself',
      venueId: 'garden',
      themeId: 'ivory-gold',
      time: 'evening',
      items: [],
    },
  ];

  function thumbSVG(icon) {
    const stroke = '#8A6B2F';
    const fill = '#F6F0E2';
    const map = {
      stage: `<rect x="6" y="22" width="36" height="12" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><rect x="10" y="10" width="28" height="12" rx="2" fill="#fff" stroke="${stroke}" stroke-width="1.6"/><path d="M16 14h16" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="9" r="2.2" fill="${stroke}"/><circle cx="38" cy="9" r="2.2" fill="${stroke}"/>`,
      mandap: `<path d="M10 18L24 8l14 10H10z" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M14 18v16M34 18v16M20 18v16M28 18v16" stroke="${stroke}" stroke-width="1.8"/><rect x="10" y="34" width="28" height="4" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`,
      chairs: `<rect x="9" y="12" width="7" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><rect x="20.5" y="12" width="7" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><rect x="32" y="12" width="7" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><rect x="9" y="24" width="7" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><rect x="20.5" y="24" width="7" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><rect x="32" y="24" width="7" height="7" rx="1.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`,
      sofa: `<rect x="8" y="18" width="32" height="12" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><rect x="11" y="14" width="26" height="8" rx="3" fill="#fff" stroke="${stroke}" stroke-width="1.5"/><path d="M14 30v4M34 30v4" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/>`,
      table: `<circle cx="24" cy="24" r="10" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><circle cx="24" cy="24" r="3" fill="${stroke}"/><circle cx="24" cy="10" r="2.2" fill="#fff" stroke="${stroke}" stroke-width="1.3"/><circle cx="24" cy="38" r="2.2" fill="#fff" stroke="${stroke}" stroke-width="1.3"/><circle cx="10" cy="24" r="2.2" fill="#fff" stroke="${stroke}" stroke-width="1.3"/><circle cx="38" cy="24" r="2.2" fill="#fff" stroke="${stroke}" stroke-width="1.3"/>`,
      longtable: `<rect x="7" y="18" width="34" height="12" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M14 24h20" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/><circle cx="13" cy="14" r="2" stroke="${stroke}" fill="#fff"/><circle cx="24" cy="14" r="2" stroke="${stroke}" fill="#fff"/><circle cx="35" cy="14" r="2" stroke="${stroke}" fill="#fff"/><circle cx="13" cy="34" r="2" stroke="${stroke}" fill="#fff"/><circle cx="24" cy="34" r="2" stroke="${stroke}" fill="#fff"/><circle cx="35" cy="34" r="2" stroke="${stroke}" fill="#fff"/>`,
      cocktail: `<circle cx="15" cy="24" r="6" fill="${fill}" stroke="${stroke}" stroke-width="1.7"/><circle cx="33" cy="24" r="6" fill="${fill}" stroke="${stroke}" stroke-width="1.7"/><circle cx="15" cy="24" r="1.8" fill="${stroke}"/><circle cx="33" cy="24" r="1.8" fill="${stroke}"/>`,
      gate: `<path d="M10 36V14h28v22" fill="none" stroke="${stroke}" stroke-width="2.6"/><path d="M16 36V22a8 8 0 0 1 16 0v14" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`,
      arch: `<path d="M11 36V22a13 13 0 0 1 26 0v14" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="10" r="2.8" fill="${stroke}"/><circle cx="14" cy="16" r="2" fill="${fill}" stroke="${stroke}"/><circle cx="34" cy="16" r="2" fill="${fill}" stroke="${stroke}"/>`,
      carpet: `<path d="M17 8h14l4 32H13L17 8z" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M24 10v28" stroke="${stroke}" stroke-dasharray="3 3" stroke-width="1.4"/>`,
      led: `<rect x="6" y="10" width="36" height="22" rx="2.5" fill="#1E2638" stroke="${stroke}" stroke-width="1.8"/><path d="M14 25l6-7 5 5 6-8 4 10" fill="none" stroke="#D4AF5A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 32v5M28 32v5M16 37h16" stroke="${stroke}" stroke-width="1.8"/>`,
      backdrop: `<path d="M10 36V20a14 14 0 0 1 28 0v16z" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M16 36V23a8 8 0 0 1 16 0v13" fill="#fff" stroke="${stroke}" stroke-width="1.5"/>`,
      dance: `<rect x="9" y="9" width="30" height="30" rx="3" fill="#1E2638" stroke="${stroke}" stroke-width="1.8"/><rect x="13" y="13" width="9" height="9" fill="#D4AF5A" opacity=".85"/><rect x="26" y="13" width="9" height="9" fill="#F6F0E2" opacity=".35"/><rect x="13" y="26" width="9" height="9" fill="#F6F0E2" opacity=".35"/><rect x="26" y="26" width="9" height="9" fill="#D4AF5A" opacity=".85"/>`,
      dj: `<rect x="8" y="22" width="32" height="12" rx="2" fill="#1E2638" stroke="${stroke}" stroke-width="1.8"/><circle cx="17" cy="28" r="3" stroke="#D4AF5A" stroke-width="1.5" fill="none"/><circle cx="31" cy="28" r="3" stroke="#D4AF5A" stroke-width="1.5" fill="none"/><path d="M10 14h28" stroke="${stroke}" stroke-width="2"/><circle cx="16" cy="14" r="2" fill="#D4AF5A"/><circle cx="24" cy="14" r="2" fill="#D4AF5A"/><circle cx="32" cy="14" r="2" fill="#D4AF5A"/>`,
      buffet: `<rect x="6" y="22" width="36" height="12" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><rect x="10" y="16" width="7" height="6" rx="1.5" fill="#fff" stroke="${stroke}" stroke-width="1.4"/><rect x="20.5" y="16" width="7" height="6" rx="1.5" fill="#fff" stroke="${stroke}" stroke-width="1.4"/><rect x="31" y="16" width="7" height="6" rx="1.5" fill="#fff" stroke="${stroke}" stroke-width="1.4"/>`,
      bar: `<rect x="7" y="24" width="34" height="12" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M11 24V12h26v12" fill="none" stroke="${stroke}" stroke-width="1.8"/><path d="M15 16h18" stroke="#D4AF5A" stroke-width="2" stroke-linecap="round"/>`,
      light: `<path d="M16 36V16M32 36V16" stroke="${stroke}" stroke-width="2"/><circle cx="16" cy="13" r="4.5" fill="#FBE8B0" stroke="${stroke}" stroke-width="1.5"/><circle cx="32" cy="13" r="4.5" fill="#FBE8B0" stroke="${stroke}" stroke-width="1.5"/>`,
      canopy: `<path d="M7 14q17 10 34 0" fill="none" stroke="${stroke}" stroke-width="1.8"/><path d="M7 22q17 10 34 0" fill="none" stroke="${stroke}" stroke-width="1.5" opacity=".7"/><circle cx="14" cy="18" r="1.8" fill="#D4AF5A"/><circle cx="24" cy="21" r="1.8" fill="#D4AF5A"/><circle cx="34" cy="18" r="1.8" fill="#D4AF5A"/>`,
      chandelier: `<path d="M24 7v7" stroke="${stroke}" stroke-width="1.8"/><path d="M12 24h24M16 14h16" stroke="${stroke}" stroke-width="1.6"/><path d="M16 14l-4 10h24l-4-10" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/><path d="M15 24l9 10 9-10" fill="#fff" stroke="${stroke}" stroke-width="1.3"/>`,
      plant: `<rect x="17" y="27" width="14" height="10" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><circle cx="24" cy="18" r="7" fill="#dce6d8" stroke="${stroke}" stroke-width="1.6"/><circle cx="18" cy="20" r="4.5" fill="#e9f0e6" stroke="${stroke}" stroke-width="1.3"/><circle cx="30" cy="20" r="4.5" fill="#e9f0e6" stroke="${stroke}" stroke-width="1.3"/>`,
      elephant: `<path d="M10 34V22c0-5 4-8 8-8s7 3 7 8v12h-4v-7h-7v7h-4z" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/><path d="M25 22c3 0 6 2 6 6v4" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round"/><circle cx="19" cy="19" r="1.5" fill="${stroke}"/>`,
      utility: `<rect x="9" y="14" width="30" height="22" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M9 21h30M19 21v15" stroke="${stroke}" stroke-width="1.4"/>`,
    };
    return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">${map[icon] || map.stage}</svg>`;
  }

  global.PG_PLANNER_DATA = {
    EVENT_TYPES,
    VENUES,
    SURFACES,
    THEMES,
    COMPONENT_COLORS,
    COMPONENT_TEXTURES,
    CATEGORIES,
    ASSETS,
    TEMPLATES,
    thumbSVG,
  };
})(window);
