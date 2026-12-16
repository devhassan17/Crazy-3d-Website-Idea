import { DepartmentZone, StoreProduct } from '../types';

export const DEPARTMENT_ZONES: DepartmentZone[] = [
  {
    id: 'atrium',
    name: 'Grand Atrium',
    shortName: 'Atrium',
    subtitle: 'Architectural Flagship Overview',
    cameraPos: [0, 2.15, 13.0],
    cameraTarget: [0, 1.75, -2.5],
    accentColor: '#D4AF37'
  },
  {
    id: 'footwear',
    name: 'Footwear Gallery',
    shortName: 'Footwear',
    subtitle: 'West Wing • Sculpted Technical Silhouettes',
    cameraPos: [-5.4, 1.9, 0.2],
    cameraTarget: [-10.8, 1.45, 0.0],
    accentColor: '#E5E7EB'
  },
  {
    id: 'tech',
    name: 'Audio & Tech Pavilion',
    shortName: 'Audio & Tech',
    subtitle: 'East Wing • CNC-Machined Acoustics & Optics',
    cameraPos: [5.4, 1.9, 0.2],
    cameraTarget: [10.8, 1.45, 0.0],
    accentColor: '#94A3B8'
  },
  {
    id: 'horology',
    name: 'Horology & Optics Atelier',
    shortName: 'Horology',
    subtitle: 'North Vault • Glass Vitrine Collection',
    cameraPos: [0, 1.95, -5.8],
    cameraTarget: [0, 1.5, -11.4],
    accentColor: '#D4AF37'
  },
  {
    id: 'fragrance',
    name: 'Fragrance & Objects',
    shortName: 'Fragrance',
    subtitle: 'Central Island • Crystal Flacons & Vessels',
    cameraPos: [0, 2.0, 4.6],
    cameraTarget: [0, 1.32, -0.5],
    accentColor: '#B87D4B'
  }
];

export const STORE_PRODUCTS: StoreProduct[] = [
  // =========================================================================
  // WEST WING: FOOTWEAR GALLERY
  // =========================================================================
  {
    id: 'strata-x-runner',
    sku: 'AET-FW-01',
    name: 'STRATA-X CARBON',
    subtitle: 'Dual-Density Carbon Plate Architectural Runner',
    department: 'footwear',
    modelType: 'sneaker_runner',
    price: 380,
    compareAtPrice: 440,
    badge: 'LIMITED DROP',
    rating: 4.9,
    reviewCount: 184,
    stock: 9,
    description:
      'Engineered with a full-length split carbon propulsion plate, breathable monofilament upper, and hand-sculpted nitrogen-infused midsole. Built in Milan for all-day urban propulsion.',
    specs: [
      { label: 'Midsole', value: 'Nitrogen Pebax® + Carbon Plate' },
      { label: 'Upper', value: 'Ballistic Ripstop & Suede' },
      { label: 'Weight', value: '278g (EU 42)' },
      { label: 'Origin', value: 'Hand-Finished in Italy' }
    ],
    sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorways: [
      { id: 'chalk-gold', name: 'Alabaster / Gold', primary: '#EAE6DF', secondary: '#181A20', accent: '#D4AF37' },
      { id: 'obsidian', name: 'Triple Obsidian', primary: '#17191E', secondary: '#0C0D10', accent: '#B87D4B' },
      { id: 'crimson-ice', name: 'Volcanic / Bone', primary: '#991B1B', secondary: '#E5E7EB', accent: '#111827' }
    ],
    display: {
      position: [-10.8, 1.24, 4.4],
      rotationY: Math.PI / 2 - 0.35,
      focusCam: [-7.6, 1.72, 4.4],
      focusTarget: [-10.8, 1.36, 4.4],
      floatAnimation: true
    }
  },
  {
    id: 'veloce-high-01',
    sku: 'AET-FW-02',
    name: 'VELOCE 01 HIGH',
    subtitle: 'Sculpted Full-Grain Nappa Luxury High-Top',
    department: 'footwear',
    modelType: 'sneaker_high',
    price: 540,
    badge: 'ATELIER',
    rating: 4.9,
    reviewCount: 112,
    stock: 6,
    description:
      'An architectural court silhouette reconstructed from Italian full-grain nappa calfskin, matte anodized ankle buckle hardware, and a stacked geometric cup sole.',
    specs: [
      { label: 'Leather', value: 'Full-Grain Tuscan Calfskin' },
      { label: 'Hardware', value: 'Brushed PVD Titanium' },
      { label: 'Lining', value: 'Perforated Lambskin' },
      { label: 'Packaging', value: 'Dust Bags + Cedar Trees' }
    ],
    sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorways: [
      { id: 'onyx-sand', name: 'Onyx / Travertine', primary: '#14161B', secondary: '#D9CFC1', accent: '#D4AF37' },
      { id: 'ivory-slate', name: 'Bone / Graphite', primary: '#E5E1D8', secondary: '#374151', accent: '#9CA3AF' },
      { id: 'espresso', name: 'Roasted Espresso', primary: '#4A2E20', secondary: '#18181B', accent: '#D4AF37' }
    ],
    display: {
      position: [-10.8, 1.24, 0.0],
      rotationY: Math.PI / 2 - 0.3,
      focusCam: [-7.6, 1.72, 0.0],
      focusTarget: [-10.8, 1.38, 0.0],
      floatAnimation: true
    }
  },
  {
    id: 'terra-monolith',
    sku: 'AET-FW-03',
    name: 'TERRA MONOLITH',
    subtitle: 'Seamless 3D-Knitted Slip-On & Vibram® Lug Sole',
    department: 'footwear',
    modelType: 'sneaker_minimal',
    price: 320,
    badge: 'BESTSELLER',
    rating: 4.8,
    reviewCount: 247,
    stock: 14,
    description:
      'Zero-waste 3D-knitted Merino technical upper fused seamlessly onto an oversized architectural lug sole with a brushed bronze heel stabilizer bar.',
    specs: [
      { label: 'Upper', value: '3D-Knit Merino Technical Yarn' },
      { label: 'Outsole', value: 'Custom Megagrip® Compound' },
      { label: 'Closure', value: 'Ergonomic Slip-On Collar' },
      { label: 'Waterproofing', value: 'DWR Hydrophobic Treatment' }
    ],
    sizes: ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colorways: [
      { id: 'travertine', name: 'Warm Sand / Bronze', primary: '#CBB99F', secondary: '#262422', accent: '#B87D4B' },
      { id: 'basalt', name: 'Basalt / Titanium', primary: '#272B33', secondary: '#111317', accent: '#CBD5E1' },
      { id: 'olive-noir', name: 'Cypress / Black', primary: '#3A4A3E', secondary: '#121417', accent: '#D4AF37' }
    ],
    display: {
      position: [-10.8, 1.24, -4.4],
      rotationY: Math.PI / 2 - 0.35,
      focusCam: [-7.6, 1.72, -4.4],
      focusTarget: [-10.8, 1.36, -4.4],
      floatAnimation: true
    }
  },

  // =========================================================================
  // EAST WING: AUDIO & INDUSTRIAL TECH PAVILION
  // =========================================================================
  {
    id: 'aether-studio-anc',
    sku: 'AET-TC-01',
    name: 'AETHER STUDIO ONE',
    subtitle: 'CNC-Anodized Titanium Reference ANC Headphones',
    department: 'tech',
    modelType: 'headphones',
    price: 690,
    compareAtPrice: 750,
    badge: 'FLAGSHIP AUDIO',
    rating: 5.0,
    reviewCount: 312,
    stock: 11,
    description:
      'Bespoke 45mm beryllium-coated planar drivers housed in bead-blasted aerospace aluminum cups with magnetic lambskin cushions and studio-grade adaptive noise cancellation.',
    specs: [
      { label: 'Drivers', value: '45mm Beryllium Planar Magnetic' },
      { label: 'Battery', value: '48h ANC On • USB-C Lossless' },
      { label: 'Chassis', value: 'CNC 6061 Aluminum & Lambskin' },
      { label: 'Spatial Audio', value: 'Head-Tracked Dolby Atmos®' }
    ],
    sizes: ['Standard Fit', 'Collector Case Edition'],
    colorways: [
      { id: 'titanium', name: 'Raw Titanium', primary: '#C5CAD2', secondary: '#1D2026', accent: '#D4AF37', metalness: 0.9, roughness: 0.2 },
      { id: 'matte-black', name: 'Matte Obsidian', primary: '#191C22', secondary: '#0D0E12', accent: '#B87D4B', metalness: 0.75, roughness: 0.28 },
      { id: 'champagne', name: 'Champagne Gold', primary: '#D8C39E', secondary: '#2E2620', accent: '#F3D98B', metalness: 0.92, roughness: 0.18 }
    ],
    display: {
      position: [10.8, 1.1, 4.4],
      rotationY: -Math.PI / 2 + 0.35,
      focusCam: [7.6, 1.72, 4.4],
      focusTarget: [10.8, 1.48, 4.4]
    }
  },
  {
    id: 'resonance-360',
    sku: 'AET-TC-02',
    name: 'RESONANCE 360°',
    subtitle: 'Omnidirectional Sculptural Home Acoustic Monolith',
    department: 'tech',
    modelType: 'speaker',
    price: 1190,
    badge: 'AWARD WINNER',
    rating: 4.9,
    reviewCount: 96,
    stock: 5,
    description:
      'A room-filling architectural sound sculpture combining an acoustic-lens brass tweeter cone, Kvadrat wool grille wrap, and real-time room calibration DSP.',
    specs: [
      { label: 'Amplification', value: '420W Class-D Bi-Amped' },
      { label: 'Connectivity', value: 'AirPlay 2, Tidal Connect, BT 5.4' },
      { label: 'Materials', value: 'Machined Brass & Kvadrat Wool' },
      { label: 'Frequency', value: '28 Hz – 28,000 Hz' }
    ],
    sizes: ['Single Unit', 'Stereo Pair (Save 10%)'],
    colorways: [
      { id: 'charcoal-brass', name: 'Obsidian / Brass', primary: '#1B1E24', secondary: '#D4AF37', accent: '#F59E0B', metalness: 0.85, roughness: 0.25 },
      { id: 'chalk-silver', name: 'Nordic Stone / Silver', primary: '#D6D2C9', secondary: '#CBD5E1', accent: '#38BDF8', metalness: 0.75, roughness: 0.3 },
      { id: 'bronze-walnut', name: 'Espresso / Copper', primary: '#3A2820', secondary: '#B87D4B', accent: '#F59E0B', metalness: 0.8, roughness: 0.25 }
    ],
    display: {
      position: [10.8, 1.1, 0.0],
      rotationY: -Math.PI / 2,
      focusCam: [7.6, 1.72, 0.0],
      focusTarget: [10.8, 1.48, 0.0]
    }
  },
  {
    id: 'lumina-m1-camera',
    sku: 'AET-TC-03',
    name: 'LUMINA M1 RANGEFINDER',
    subtitle: 'Full-Frame 60MP Magnesium Digital Rangefinder',
    department: 'tech',
    modelType: 'camera',
    price: 3850,
    badge: 'PRE-ORDER',
    rating: 5.0,
    reviewCount: 64,
    stock: 3,
    description:
      'Milled from a solid block of magnesium alloy and brass top-plate with an f/1.4 aspherical 35mm cinema lens. Pure mechanical dials with zero menu clutter.',
    specs: [
      { label: 'Sensor', value: '60MP BSI Full-Frame CMOS' },
      { label: 'Included Lens', value: '35mm f/1.4 APO-Summilux Glass' },
      { label: 'Body', value: 'Solid Brass Top Plate + Vulcanite' },
      { label: 'Storage', value: '256GB Internal NVMe + UHS-II' }
    ],
    sizes: ['Body + 35mm f/1.4 Kit', 'Body Only'],
    colorways: [
      { id: 'stealth-noir', name: 'Stealth Black Paint', primary: '#16181D', secondary: '#2A2E37', accent: '#DC2626', metalness: 0.85, roughness: 0.22 },
      { id: 'silver-chrome', name: 'Silver Chrome', primary: '#D4D8DF', secondary: '#1A1C20', accent: '#D4AF37', metalness: 0.94, roughness: 0.16 },
      { id: 'titanium-ed', name: 'Safari Titanium', primary: '#6B705C', secondary: '#1F221C', accent: '#D4AF37', metalness: 0.82, roughness: 0.28 }
    ],
    display: {
      position: [10.8, 1.1, -4.4],
      rotationY: -Math.PI / 2 - 0.25,
      focusCam: [7.6, 1.72, -4.4],
      focusTarget: [10.8, 1.42, -4.4]
    }
  },

  // =========================================================================
  // NORTH ATRIUM: HOROLOGY & OPTICS ATELIER (GLASS VITRINES)
  // =========================================================================
  {
    id: 'chronos-ti-41',
    sku: 'AET-HR-01',
    name: 'CHRONOS TI-41',
    subtitle: 'Grade-5 Brushed Titanium Integrated Automatic',
    department: 'horology',
    modelType: 'watch_sport',
    price: 4200,
    badge: 'SWISS CALIBRE',
    rating: 5.0,
    reviewCount: 73,
    stock: 4,
    description:
      'Ultra-thin 8.4mm Grade-5 titanium octagonal case housing an in-house 72-hour micro-rotor automatic movement. Hand-chamfered links and anti-reflective sapphire crystal.',
    specs: [
      { label: 'Movement', value: 'Calibre AET-01 Micro-Rotor' },
      { label: 'Power Reserve', value: '72 Hours • 28,800 vph' },
      { label: 'Case', value: '41mm Grade-5 Titanium (100m)' },
      { label: 'Crystal', value: 'Double-Domed Sapphire' }
    ],
    sizes: ['39mm', '41mm'],
    colorways: [
      { id: 'ice-steel', name: 'Titanium / Glacier Dial', primary: '#C8CFD8', secondary: '#1B365D', accent: '#F8FAFC', metalness: 0.95, roughness: 0.14 },
      { id: 'slate-gold', name: 'Gunmetal / Gold Indices', primary: '#3A3F4B', secondary: '#101216', accent: '#D4AF37', metalness: 0.92, roughness: 0.18 },
      { id: 'emerald-ti', name: 'Titanium / British Green', primary: '#C8CFD8', secondary: '#143D2B', accent: '#D4AF37', metalness: 0.95, roughness: 0.14 }
    ],
    display: {
      position: [-4.4, 1.14, -11.4],
      rotationY: 0.22,
      focusCam: [-4.4, 1.72, -8.3],
      focusTarget: [-4.4, 1.44, -11.4],
      hasVitrine: true
    }
  },
  {
    id: 'eclipse-gmt-gold',
    sku: 'AET-HR-02',
    name: 'ECLIPSE ROSE GMT',
    subtitle: '18K Rose Gold Dual-Time Perpetual Chronograph',
    department: 'horology',
    modelType: 'watch_dress',
    price: 6850,
    badge: 'NUMBERED / 100',
    rating: 5.0,
    reviewCount: 41,
    stock: 2,
    description:
      'Individually numbered 18K brushed rose-gold masterpiece with a meteorite obsidian dial, ceramic 24-hour GMT bezel, and hand-stitched matte alligator strap.',
    specs: [
      { label: 'Case Material', value: 'Solid 18K 5N Rose Gold' },
      { label: 'Complication', value: 'True Flyer GMT + Chronograph' },
      { label: 'Dial', value: 'Sunburst Obsidian & Gold Hands' },
      { label: 'Warranty', value: '10-Year Maison Guarantee' }
    ],
    sizes: ['40mm', '42mm'],
    colorways: [
      { id: 'rose-obsidian', name: '18K Rose Gold / Onyx', primary: '#D49A79', secondary: '#101216', accent: '#F3D98B', metalness: 0.96, roughness: 0.12 },
      { id: 'yellow-gold', name: '18K Yellow Gold / Emerald', primary: '#DFBA58', secondary: '#102F23', accent: '#FFFBEB', metalness: 0.96, roughness: 0.12 },
      { id: 'platinum-noir', name: '950 Platinum / Midnight', primary: '#DCE1E8', secondary: '#0F172A', accent: '#38BDF8', metalness: 0.96, roughness: 0.1 }
    ],
    display: {
      position: [0.0, 1.14, -11.4],
      rotationY: 0,
      focusCam: [0.0, 1.72, -8.3],
      focusTarget: [0.0, 1.44, -11.4],
      hasVitrine: true
    }
  },
  {
    id: 'solis-ti-optics',
    sku: 'AET-OP-03',
    name: 'SOLIS TITANIUM 04',
    subtitle: 'Japanese Beta-Titanium Architectural Sunglasses',
    department: 'horology',
    modelType: 'sunglasses',
    price: 460,
    badge: 'SABAE JAPAN',
    rating: 4.9,
    reviewCount: 158,
    stock: 15,
    description:
      'Handcrafted in Sabae, Japan from featherweight 18-gram beta-titanium with sculpted architectural rim shields and Zeiss® anti-reflective mineral glass lenses.',
    specs: [
      { label: 'Frame', value: 'Japanese Beta-Titanium (18g)' },
      { label: 'Lenses', value: 'Carl Zeiss® Polarized Mineral' },
      { label: 'UV Rating', value: '100% UVA/UVB Category 3' },
      { label: 'Case', value: 'Molded Full-Grain Leather Case' }
    ],
    sizes: ['50-21-145 (Regular)', '53-21-148 (Wide)'],
    colorways: [
      { id: 'gold-amber', name: 'Brushed Gold / Amber', primary: '#D4AF37', secondary: '#3B2816', accent: '#F3D98B', metalness: 0.94, roughness: 0.16 },
      { id: 'obsidian-smoke', name: 'Matte Black / Smoke', primary: '#181A20', secondary: '#111827', accent: '#94A3B8', metalness: 0.85, roughness: 0.25 },
      { id: 'silver-cobalt', name: 'Raw Silver / Cobalt', primary: '#D1D5DB', secondary: '#1E3A8A', accent: '#38BDF8', metalness: 0.95, roughness: 0.14 }
    ],
    display: {
      position: [4.4, 1.14, -11.4],
      rotationY: -0.22,
      focusCam: [4.4, 1.72, -8.3],
      focusTarget: [4.4, 1.42, -11.4],
      hasVitrine: true
    }
  },

  // =========================================================================
  // CENTRAL ATRIUM ISLAND: FRAGRANCE & ARCHITECTURAL OBJECTS
  // =========================================================================
  {
    id: 'noir-01-extrait',
    sku: 'AET-FR-01',
    name: 'NOIR 01 EXTRAIT',
    subtitle: '32% Extrait de Parfum • Smoked Cedar, Bergamot & Ambergris',
    department: 'fragrance',
    modelType: 'fragrance_faceted',
    price: 265,
    badge: 'SIGNATURE SCENT',
    rating: 4.9,
    reviewCount: 289,
    stock: 22,
    description:
      'Compounded in Grasse at 32% oil concentration. Opens with cold-pressed Calabrian bergamot and black cardamom, settling into smoked Atlas cedarwood and warm mineral amber.',
    specs: [
      { label: 'Concentration', value: '32% Extrait de Parfum' },
      { label: 'Top Notes', value: 'Calabrian Bergamot, Black Pepper' },
      { label: 'Base Notes', value: 'Smoked Cedar, Vetiver, Amber' },
      { label: 'Flacon', value: 'Heavy Cut Crystal + Magnetic Brass Cap' }
    ],
    sizes: ['50ml', '100ml'],
    colorways: [
      { id: 'amber-noir', name: 'Smoked Amber Crystal', primary: '#B45309', secondary: '#D4AF37', accent: '#FDE68A' },
      { id: 'obsidian-smoke', name: 'Obsidian Reserve', primary: '#1E293B', secondary: '#CBD5E1', accent: '#94A3B8' },
      { id: 'rose-cuir', name: 'Rose Cuir Edition', primary: '#881337', secondary: '#D4AF37', accent: '#FDA4AF' }
    ],
    display: {
      position: [-1.75, 0.95, -0.5],
      rotationY: 0.25,
      focusCam: [-1.75, 1.65, 2.2],
      focusTarget: [-1.75, 1.26, -0.5]
    }
  },
  {
    id: 'solaris-oud',
    sku: 'AET-FR-02',
    name: 'SOLARIS OUD',
    subtitle: 'Golden Saffron, Sacred Incense & Aged Sandalwood',
    department: 'fragrance',
    modelType: 'fragrance_cylinder',
    price: 310,
    badge: 'EXCLUSIVE',
    rating: 5.0,
    reviewCount: 142,
    stock: 8,
    description:
      'Luminous sun-drenched saffron and Omani frankincense layered over creamy Mysore sandalwood and sustainably harvested dark oud inside a blown glass architectural vessel.',
    specs: [
      { label: 'Concentration', value: '35% Pure Parfum' },
      { label: 'Heart Notes', value: 'Saffron, Omani Frankincense' },
      { label: 'Dry Down', value: 'Mysore Sandalwood, Wild Oud' },
      { label: 'Refillable', value: 'Yes • Precision Screw Atomizer' }
    ],
    sizes: ['50ml', '100ml'],
    colorways: [
      { id: 'solar-gold', name: 'Liquid Gold / Brass', primary: '#D97706', secondary: '#EAB308', accent: '#FFFBEB' },
      { id: 'midnight-blue', name: 'Cobalt Night / Silver', primary: '#1D4ED8', secondary: '#E2E8F0', accent: '#93C5FD' },
      { id: 'jade-vetiver', name: 'Emerald / Brushed Gold', primary: '#065F46', secondary: '#D4AF37', accent: '#6EE7B7' }
    ],
    display: {
      position: [0.0, 0.95, -0.5],
      rotationY: 0,
      focusCam: [0.0, 1.65, 2.2],
      focusTarget: [0.0, 1.26, -0.5]
    }
  },
  {
    id: 'kinetic-diffuser',
    sku: 'AET-OB-03',
    name: 'MONOLITH DIFFUSER',
    subtitle: 'Fluted Travertine & Brushed Brass Cold-Air Nebulizer',
    department: 'fragrance',
    modelType: 'diffuser',
    price: 420,
    badge: 'HOME OBJECT',
    rating: 4.8,
    reviewCount: 119,
    stock: 13,
    description:
      'Waterless cold-air micro-nebulizer sculpted from solid fluted ceramic and warm brushed brass, emitting whisper-quiet architectural fragrance with a subtle ambient halo glow.',
    specs: [
      { label: 'Technology', value: 'Waterless Cold-Air Nebulization' },
      { label: 'Coverage', value: 'Up to 120 m² / 1,300 sq ft' },
      { label: 'Finish', value: 'Hand-Fluted Stoneware & Brass' },
      { label: 'Included', value: '2x 30ml Noir & Solaris Oils' }
    ],
    sizes: ['Standard Vessel', 'Vessel + 4 Oil Archive'],
    colorways: [
      { id: 'travertine-brass', name: 'Travertine / Brass', primary: '#DFD6C7', secondary: '#D4AF37', accent: '#F59E0B' },
      { id: 'basalt-copper', name: 'Charcoal / Copper', primary: '#1F2229', secondary: '#B87D4B', accent: '#F59E0B' },
      { id: 'terracotta', name: 'Sienna Clay / Gold', primary: '#8C4A32', secondary: '#D4AF37', accent: '#FDE68A' }
    ],
    display: {
      position: [1.75, 0.95, -0.5],
      rotationY: -0.25,
      focusCam: [1.75, 1.65, 2.2],
      focusTarget: [1.75, 1.26, -0.5]
    }
  }
];

