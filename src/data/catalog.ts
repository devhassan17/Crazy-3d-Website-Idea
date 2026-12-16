import { DepartmentZone, StoreProduct } from '../types';

export const DEPARTMENT_ZONES: DepartmentZone[] = [
  {
    id: 'atrium',
    name: 'Main Hall',
    shortName: 'Main Hall',
    subtitle: 'Central Courtyard & Olive Tree',
    cameraPos: [0, 1.92, 11.2],
    cameraTarget: [0, 1.65, -1.2],
    accentColor: '#9A7B4F'
  },
  {
    id: 'footwear',
    name: 'Footwear',
    shortName: 'Footwear',
    subtitle: 'West Wall • Italian Footwear',
    cameraPos: [-4.6, 1.82, 0.2],
    cameraTarget: [-9.8, 1.38, -0.4],
    accentColor: '#2C2A27'
  },
  {
    id: 'tech',
    name: 'Audio & Cameras',
    shortName: 'Audio & Tech',
    subtitle: 'East Wall • Listening & Optics',
    cameraPos: [4.6, 1.82, 0.2],
    cameraTarget: [9.8, 1.38, -0.4],
    accentColor: '#2C2A27'
  },
  {
    id: 'horology',
    name: 'Watches & Eyewear',
    shortName: 'Watches',
    subtitle: 'North Alcove • Glass Cloches',
    cameraPos: [0, 1.84, -4.8],
    cameraTarget: [0, 1.42, -10.1],
    accentColor: '#9A7B4F'
  },
  {
    id: 'fragrance',
    name: 'Fragrance & Home',
    shortName: 'Fragrance',
    subtitle: 'Center Table • Scents & Vessels',
    cameraPos: [0, 1.82, 4.9],
    cameraTarget: [0, 1.25, 0.6],
    accentColor: '#8B6B4A'
  }
];

export const STORE_PRODUCTS: StoreProduct[] = [
  // =========================================================================
  // WEST ARC: FOOTWEAR
  // =========================================================================
  {
    id: 'strata-x-runner',
    sku: 'FW-01',
    name: 'No. 01 Low Runner',
    subtitle: 'Suede, ripstop mesh & sculpted dual-density sole',
    department: 'footwear',
    modelType: 'sneaker_runner',
    price: 340,
    compareAtPrice: 390,
    badge: 'New Season',
    rating: 4.9,
    reviewCount: 184,
    stock: 9,
    description:
      'Low-profile everyday runner cut from Italian suede and open-cell ripstop mesh over a lightweight molded foam sole. Finished by hand in Marche, Italy.',
    specs: [
      { label: 'Sole', value: 'Molded EVA + Rubber Tread' },
      { label: 'Upper', value: 'Italian Suede & Ripstop' },
      { label: 'Weight', value: '278g (EU 42)' },
      { label: 'Made In', value: 'Marche, Italy' }
    ],
    sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorways: [
      { id: 'chalk-gold', name: 'Chalk / Brass', primary: '#E8E3DA', secondary: '#22211F', accent: '#A6824C' },
      { id: 'obsidian', name: 'Charcoal / Espresso', primary: '#202124', secondary: '#111112', accent: '#8E6843' },
      { id: 'crimson-ice', name: 'Oxblood / Bone', primary: '#7A2828', secondary: '#E5E0D8', accent: '#1F1E1C' }
    ],
    display: {
      position: [-9.3, 1.18, 3.5],
      rotationY: Math.PI / 2 - 0.5,
      focusCam: [-6.4, 1.66, 2.9],
      focusTarget: [-9.3, 1.34, 3.5]
    }
  },
  {
    id: 'veloce-high-01',
    sku: 'FW-02',
    name: 'Cortina High-Top',
    subtitle: 'Full-grain Tuscan calfskin court silhouette',
    department: 'footwear',
    modelType: 'sneaker_high',
    price: 495,
    badge: 'Small Batch',
    rating: 4.9,
    reviewCount: 112,
    stock: 6,
    description:
      'Structured high-top constructed from vegetable-tanned Tuscan calfskin with padded ankle support, waxed cotton laces, and a stitched cupsole.',
    specs: [
      { label: 'Leather', value: 'Full-Grain Tuscan Calfskin' },
      { label: 'Lining', value: 'Unlined Soft Lambskin' },
      { label: 'Laces', value: 'Waxed Organic Cotton' },
      { label: 'Includes', value: 'Cotton Dust Bags' }
    ],
    sizes: ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    colorways: [
      { id: 'onyx-sand', name: 'Black / Travertine', primary: '#1A1A1C', secondary: '#D9CFC1', accent: '#A6824C' },
      { id: 'ivory-slate', name: 'Bone / Slate', primary: '#E5E0D5', secondary: '#3E4249', accent: '#8C8984' },
      { id: 'espresso', name: 'Espresso Leather', primary: '#4B3224', secondary: '#1C1A18', accent: '#A6824C' }
    ],
    display: {
      position: [-10.1, 1.18, -0.4],
      rotationY: Math.PI / 2 - 0.2,
      focusCam: [-6.9, 1.66, -0.4],
      focusTarget: [-10.1, 1.34, -0.4]
    }
  },
  {
    id: 'terra-monolith',
    sku: 'FW-03',
    name: 'Siena Knit Slip-On',
    subtitle: 'Seamless merino knit upper with lugged rubber sole',
    department: 'footwear',
    modelType: 'sneaker_minimal',
    price: 290,
    rating: 4.8,
    reviewCount: 247,
    stock: 14,
    description:
      'Breathable seamless merino wool knit fused directly to a grippy lugged outsole. Easy slip-on collar designed for long travel days.',
    specs: [
      { label: 'Upper', value: 'Knitted Merino Wool Blend' },
      { label: 'Outsole', value: 'High-Traction Rubber Lug' },
      { label: 'Fit', value: 'True to Size, Sock Collar' },
      { label: 'Care', value: 'Water-Repellent Finish' }
    ],
    sizes: ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    colorways: [
      { id: 'travertine', name: 'Warm Sand', primary: '#CBB99F', secondary: '#262422', accent: '#9A7248' },
      { id: 'basalt', name: 'Basalt Grey', primary: '#33363C', secondary: '#17181B', accent: '#A3A8B0' },
      { id: 'olive-noir', name: 'Cypress Olive', primary: '#445245', secondary: '#181A18', accent: '#9A7B4F' }
    ],
    display: {
      position: [-9.2, 1.18, -4.3],
      rotationY: Math.PI / 2 + 0.25,
      focusCam: [-6.4, 1.66, -3.5],
      focusTarget: [-9.2, 1.34, -4.3]
    }
  },

  // =========================================================================
  // EAST ARC: AUDIO & CAMERAS
  // =========================================================================
  {
    id: 'aether-studio-anc',
    sku: 'AU-01',
    name: 'Studio Reference H1',
    subtitle: 'Machined aluminum wireless over-ear headphones',
    department: 'tech',
    modelType: 'headphones',
    price: 620,
    compareAtPrice: 680,
    badge: 'Flagship',
    rating: 4.9,
    reviewCount: 312,
    stock: 11,
    description:
      'Bead-blasted aluminum earcups paired with replaceable magnetic lambskin cushions and 45mm planar drivers. Warm, neutral sound with 48-hour battery life.',
    specs: [
      { label: 'Drivers', value: '45mm Planar Magnetic' },
      { label: 'Battery', value: '48 Hours • USB-C Audio' },
      { label: 'Materials', value: 'Anodized Aluminum & Lambskin' },
      { label: 'Weight', value: '315g' }
    ],
    sizes: ['Standard Edition', 'With Travel Case'],
    colorways: [
      { id: 'titanium', name: 'Brushed Silver', primary: '#C8CCD2', secondary: '#1F2126', accent: '#B5935A', metalness: 0.9, roughness: 0.22 },
      { id: 'matte-black', name: 'Matte Black', primary: '#1E2024', secondary: '#111214', accent: '#9A744B', metalness: 0.72, roughness: 0.3 },
      { id: 'champagne', name: 'Warm Sand', primary: '#D4C3A6', secondary: '#2E2620', accent: '#C8A66A', metalness: 0.88, roughness: 0.2 }
    ],
    display: {
      position: [9.3, 1.1, 3.5],
      rotationY: -Math.PI / 2 + 0.45,
      focusCam: [6.4, 1.66, 2.9],
      focusTarget: [9.3, 1.44, 3.5]
    }
  },
  {
    id: 'resonance-360',
    sku: 'AU-02',
    name: 'Mono Floor Speaker',
    subtitle: 'Omnidirectional Kvadrat wool & brushed brass home speaker',
    department: 'tech',
    modelType: 'speaker',
    price: 1150,
    rating: 4.9,
    reviewCount: 96,
    stock: 5,
    description:
      'Room-filling wireless home speaker combining a turned solid-brass acoustic tweeter cone with woven Kvadrat wool fabric and automatic room calibration.',
    specs: [
      { label: 'Output', value: '420W Class-D Bi-Amped' },
      { label: 'Streaming', value: 'AirPlay 2, Spotify, BT 5.4' },
      { label: 'Finish', value: 'Solid Brass & Kvadrat Wool' },
      { label: 'Response', value: '28 Hz – 28 kHz' }
    ],
    sizes: ['Single Speaker', 'Matched Stereo Pair'],
    colorways: [
      { id: 'charcoal-brass', name: 'Charcoal / Brass', primary: '#24262B', secondary: '#C4A05E', accent: '#E5B869', metalness: 0.85, roughness: 0.26 },
      { id: 'chalk-silver', name: 'Oatmeal / Silver', primary: '#D6D0C4', secondary: '#C4C9D0', accent: '#94A3B8', metalness: 0.78, roughness: 0.3 },
      { id: 'bronze-walnut', name: 'Espresso / Bronze', primary: '#3C2C23', secondary: '#A6784B', accent: '#D4A56A', metalness: 0.8, roughness: 0.26 }
    ],
    display: {
      position: [10.1, 1.1, -0.4],
      rotationY: -Math.PI / 2,
      focusCam: [6.9, 1.66, -0.4],
      focusTarget: [10.1, 1.44, -0.4]
    }
  },
  {
    id: 'lumina-m1-camera',
    sku: 'CA-03',
    name: 'M-Type 35mm Digital',
    subtitle: 'Full-frame 60MP brass-plate digital rangefinder',
    department: 'tech',
    modelType: 'camera',
    price: 3850,
    badge: 'Back in Stock',
    rating: 5.0,
    reviewCount: 64,
    stock: 3,
    description:
      'Milled magnesium chassis with a solid brass top plate, manual shutter and ISO dials, and a bright 35mm f/1.4 aspherical glass prime lens.',
    specs: [
      { label: 'Sensor', value: '60MP Full-Frame CMOS' },
      { label: 'Lens', value: '35mm f/1.4 Aspherical Prime' },
      { label: 'Chassis', value: 'Magnesium + Brass Top Plate' },
      { label: 'Memory', value: '256GB Internal + SD UHS-II' }
    ],
    sizes: ['Body + 35mm Lens', 'Body Only'],
    colorways: [
      { id: 'stealth-noir', name: 'Black Paint', primary: '#191B1F', secondary: '#2A2C30', accent: '#B91C1C', metalness: 0.84, roughness: 0.24 },
      { id: 'silver-chrome', name: 'Silver Chrome', primary: '#D4D7DC', secondary: '#1D1E22', accent: '#B91C1C', metalness: 0.94, roughness: 0.16 },
      { id: 'titanium-ed', name: 'Olive Enamel', primary: '#5A614F', secondary: '#1F211D', accent: '#C4A05E', metalness: 0.8, roughness: 0.28 }
    ],
    display: {
      position: [9.2, 1.1, -4.3],
      rotationY: -Math.PI / 2 - 0.35,
      focusCam: [6.4, 1.66, -3.5],
      focusTarget: [9.2, 1.38, -4.3]
    }
  },

  // =========================================================================
  // NORTH ARC: WATCHES & EYEWEAR (BLOWN-GLASS CLOCHES)
  // =========================================================================
  {
    id: 'chronos-ti-41',
    sku: 'WT-01',
    name: 'Calibre 41 Automatic',
    subtitle: 'Grade-5 brushed titanium integrated sports watch',
    department: 'horology',
    modelType: 'watch_sport',
    price: 4200,
    badge: 'Swiss Made',
    rating: 5.0,
    reviewCount: 73,
    stock: 4,
    description:
      'Slim 8.4mm Grade-5 titanium octagonal case housing a 72-hour micro-rotor automatic movement with hand-beveled bracelet links and domed sapphire.',
    specs: [
      { label: 'Movement', value: 'Micro-Rotor Automatic' },
      { label: 'Reserve', value: '72 Hours • 28,800 vph' },
      { label: 'Case', value: '41mm Grade-5 Titanium' },
      { label: 'Water Res.', value: '100m / 10 ATM' }
    ],
    sizes: ['39mm', '41mm'],
    colorways: [
      { id: 'ice-steel', name: 'Titanium / Slate Blue', primary: '#C8CDD4', secondary: '#203652', accent: '#F4F4F5', metalness: 0.94, roughness: 0.16 },
      { id: 'slate-gold', name: 'Gunmetal / Brass', primary: '#454A54', secondary: '#16181C', accent: '#C8A262', metalness: 0.9, roughness: 0.2 },
      { id: 'emerald-ti', name: 'Titanium / Pine', primary: '#C8CDD4', secondary: '#1B3D2F', accent: '#C8A262', metalness: 0.94, roughness: 0.16 }
    ],
    display: {
      position: [-4.1, 1.1, -9.6],
      rotationY: 0.35,
      focusCam: [-3.3, 1.66, -6.7],
      focusTarget: [-4.1, 1.4, -9.6],
      hasVitrine: true
    }
  },
  {
    id: 'eclipse-gmt-gold',
    sku: 'WT-02',
    name: 'GMT Dress 40mm',
    subtitle: '18K rose gold dual-time mechanical dress watch',
    department: 'horology',
    modelType: 'watch_dress',
    price: 6850,
    badge: 'Numbered',
    rating: 5.0,
    reviewCount: 41,
    stock: 2,
    description:
      'Warm 18K brushed rose-gold case with sunburst black lacquer dial, independent jumping local-hour GMT hand, and hand-stitched matte calfskin strap.',
    specs: [
      { label: 'Case', value: 'Solid 18K 5N Rose Gold' },
      { label: 'Function', value: 'True Flyer Dual-Time GMT' },
      { label: 'Crystal', value: 'Double-Domed Sapphire' },
      { label: 'Warranty', value: '10-Year Service Guarantee' }
    ],
    sizes: ['40mm', '42mm'],
    colorways: [
      { id: 'rose-obsidian', name: 'Rose Gold / Black', primary: '#CE987A', secondary: '#141518', accent: '#E5C69A', metalness: 0.95, roughness: 0.14 },
      { id: 'yellow-gold', name: 'Yellow Gold / Pine', primary: '#D8B562', secondary: '#143025', accent: '#F7EBD2', metalness: 0.95, roughness: 0.14 },
      { id: 'platinum-noir', name: 'Platinum / Navy', primary: '#D6DBE2', secondary: '#131D30', accent: '#E2E8F0', metalness: 0.95, roughness: 0.12 }
    ],
    display: {
      position: [0.0, 1.1, -10.3],
      rotationY: 0,
      focusCam: [0.0, 1.66, -7.2],
      focusTarget: [0.0, 1.4, -10.3],
      hasVitrine: true
    }
  },
  {
    id: 'solis-ti-optics',
    sku: 'EW-03',
    name: 'Sabae Frame 04',
    subtitle: 'Japanese beta-titanium sunglasses with mineral glass lenses',
    department: 'horology',
    modelType: 'sunglasses',
    price: 440,
    badge: 'Sabae, Japan',
    rating: 4.9,
    reviewCount: 158,
    stock: 15,
    description:
      'Made in Sabae, Japan from lightweight 18-gram beta-titanium with sculpted brow bar and polarized mineral glass lenses.',
    specs: [
      { label: 'Frame', value: 'Japanese Beta-Titanium (18g)' },
      { label: 'Lenses', value: 'Polarized Mineral Glass' },
      { label: 'Protection', value: '100% UVA / UVB' },
      { label: 'Case', value: 'Molded Saddle Leather Case' }
    ],
    sizes: ['50-21-145 (Regular)', '53-21-148 (Wide)'],
    colorways: [
      { id: 'gold-amber', name: 'Brushed Gold / Amber', primary: '#C8A262', secondary: '#45311D', accent: '#DFC085', metalness: 0.92, roughness: 0.18 },
      { id: 'obsidian-smoke', name: 'Matte Black / Smoke', primary: '#1E2024', secondary: '#181C22', accent: '#94A3B8', metalness: 0.84, roughness: 0.26 },
      { id: 'silver-cobalt', name: 'Raw Silver / Slate', primary: '#CED3DA', secondary: '#22334D', accent: '#94A3B8', metalness: 0.94, roughness: 0.16 }
    ],
    display: {
      position: [4.1, 1.1, -9.6],
      rotationY: -0.35,
      focusCam: [3.3, 1.66, -6.7],
      focusTarget: [4.1, 1.38, -9.6],
      hasVitrine: true
    }
  },

  // =========================================================================
  // CENTER OLIVE TREE TABLE: FRAGRANCE & HOME
  // =========================================================================
  {
    id: 'noir-01-extrait',
    sku: 'FR-01',
    name: 'Cedar & Bergamot 01',
    subtitle: 'Eau de Parfum • Cold-pressed bergamot, cardamom & dry cedar',
    department: 'fragrance',
    modelType: 'fragrance_faceted',
    price: 245,
    rating: 4.9,
    reviewCount: 289,
    stock: 22,
    description:
      'Compounded in Grasse at 32% oil concentration. Crisp Calabrian bergamot and green cardamom drying down into smoked Atlas cedarwood and dry vetiver.',
    specs: [
      { label: 'Strength', value: '32% Extrait de Parfum' },
      { label: 'Opening', value: 'Bergamot, Black Cardamom' },
      { label: 'Dry Down', value: 'Atlas Cedar, Dry Vetiver' },
      { label: 'Bottle', value: 'Heavy Glass + Brass Cap' }
    ],
    sizes: ['50ml', '100ml'],
    colorways: [
      { id: 'amber-noir', name: 'Smoked Amber', primary: '#A85C24', secondary: '#C4A05E', accent: '#EED6A8' },
      { id: 'obsidian-smoke', name: 'Dark Vetiver', primary: '#2D3744', secondary: '#C8CDD4', accent: '#94A3B8' },
      { id: 'rose-cuir', name: 'Rose Cuir', primary: '#7E2B3E', secondary: '#C4A05E', accent: '#E8B8C0' }
    ],
    display: {
      position: [-1.22, 0.96, 0.80],
      rotationY: -0.55,
      focusCam: [-2.4, 1.62, 2.7],
      focusTarget: [-1.22, 1.24, 0.80]
    }
  },
  {
    id: 'solaris-oud',
    sku: 'FR-02',
    name: 'Saffron Woods 02',
    subtitle: 'Pure Parfum • Saffron thread, frankincense & aged sandalwood',
    department: 'fragrance',
    modelType: 'fragrance_cylinder',
    price: 290,
    badge: 'Most Loved',
    rating: 5.0,
    reviewCount: 142,
    stock: 8,
    description:
      'Warm saffron and resinous Omani frankincense layered over creamy sandalwood inside a mouth-blown glass bottle with a refillable screw atomizer.',
    specs: [
      { label: 'Strength', value: '35% Pure Parfum' },
      { label: 'Heart', value: 'Saffron, Frankincense' },
      { label: 'Base', value: 'Sandalwood, Dry Amber' },
      { label: 'Refillable', value: 'Yes • Screw-Neck Glass' }
    ],
    sizes: ['50ml', '100ml'],
    colorways: [
      { id: 'solar-gold', name: 'Warm Ochre', primary: '#C27A2B', secondary: '#C8A262', accent: '#F6E7C8' },
      { id: 'midnight-blue', name: 'Indigo Glass', primary: '#2A4A7F', secondary: '#D4D8DF', accent: '#93C5FD' },
      { id: 'jade-vetiver', name: 'Forest Moss', primary: '#275946', secondary: '#C8A262', accent: '#A7F3D0' }
    ],
    display: {
      position: [0.0, 0.96, 1.28],
      rotationY: 0,
      focusCam: [0.0, 1.62, 3.6],
      focusTarget: [0.0, 1.24, 1.28]
    }
  },
  {
    id: 'kinetic-diffuser',
    sku: 'HM-03',
    name: 'Stoneware Reed Diffuser',
    subtitle: 'Hand-thrown ceramic vessel with natural rattan reeds',
    department: 'fragrance',
    modelType: 'diffuser',
    price: 185,
    rating: 4.8,
    reviewCount: 119,
    stock: 13,
    description:
      'Unfired matte stoneware amphora thrown on a wheel, paired with 250ml of botanical cedarwood oil and natural curved rattan reeds.',
    specs: [
      { label: 'Vessel', value: 'Hand-Thrown Matte Stoneware' },
      { label: 'Oil Volume', value: '250ml Botanical Blend' },
      { label: 'Longevity', value: '4–6 Months Continuous Scent' },
      { label: 'Reeds', value: 'Natural Untreated Rattan' }
    ],
    sizes: ['Vessel + 250ml Oil', 'Vessel + 2 Refill Bottles'],
    colorways: [
      { id: 'travertine-brass', name: 'Raw Limestone', primary: '#DFD6C7', secondary: '#C8A262', accent: '#D4A56A' },
      { id: 'basalt-copper', name: 'Charcoal Clay', primary: '#2B2D32', secondary: '#A6784B', accent: '#C8A262' },
      { id: 'terracotta', name: 'Sienna Terracotta', primary: '#8C4E37', secondary: '#C8A262', accent: '#E5C69A' }
    ],
    display: {
      position: [1.22, 0.96, 0.80],
      rotationY: 0.55,
      focusCam: [2.4, 1.62, 2.7],
      focusTarget: [1.22, 1.24, 0.80]
    }
  }
];
