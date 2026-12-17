export type BuiltInCategoryId = 'pipes' | 'sheets' | 'fittings' | 'bars';
export type ProductCategory = 'all' | string;
export type CategoryIconKey = 'pipes' | 'fittings' | 'sheets' | 'valves' | 'custom';

export interface ProductLine {
  id: string;
  code: string;
  standard: string;
  name: string;
  category: string;
  summary: string;
  specs: string[];
  sizeRange: string;
  grades: string[];
  finishes: string[];
  mtcStandard: string;
  applications: string[];
  imageUrl: string;
  galleryImages?: string[];
  isCustom?: boolean;
  createdByUid?: string;
}

export interface CategoryCard {
  id: string;
  code: string;
  standard: string;
  title: string;
  description: string;
  filterKey: string;
  iconName: CategoryIconKey;
  imageUrl: string;
  isCustom?: boolean;
  createdByUid?: string;
}

export interface IndustrySector {
  id: string;
  title: string;
  description: string;
  recommendedCategory: BuiltInCategoryId;
  keyAlloys: string;
  iconName: 'textiles' | 'sugar' | 'food' | 'power';
}

export interface WorkflowStep {
  number: string;
  title: string;
  description: string;
}

export const HERO_IMAGES = {
  pipesWarehouse: {
    src: '/src/assets/images/hero_pipes_warehouse_1797520420218.jpg',
    alt: 'Precision-stacked seamless stainless steel pipes and industrial alloy tubing inside a bright architectural metal warehouse',
  },
  sheetsPlates: {
    src: '/src/assets/images/hero_sheets_plates_1797520420331.jpg',
    alt: 'Cold-rolled aluminum sheets and stainless steel plates stacked with uniform precision on a heavy-duty steel pallet',
  },
  flangesValves: {
    src: '/src/assets/images/hero_flanges_valves_1797520421879.jpg',
    alt: 'Machined stainless steel flanges, industrial ball valves, and butt-weld pipe fittings on a clean inspection table',
  },
  executivePortrait: {
    src: '/src/assets/images/about_executive_warehouse_1797520424175.jpg',
    alt: 'Portrait of Yousuf Khandwala, senior industrial metals executive, standing inside the Khandwala Brothers stainless steel distribution warehouse',
  },
} as const;

export const STATS_ITEMS = [
  {
    kicker: 'FOUNDED',
    value: '1972',
    description: 'Over 5 decades of family-owned industrial supply',
  },
  {
    kicker: 'CORE LINES',
    value: '10+',
    description: 'Dedicated stainless steel & aluminum product lines',
  },
  {
    kicker: 'SECTORS SERVED',
    value: '4',
    description: 'Textiles, Sugar, Food & Beverage, Power & Cement',
  },
  {
    kicker: 'YARD & DESK',
    value: '2',
    description: 'Central stockyards for rapid factory dispatch',
  },
] as const;

export const SHOP_CATEGORIES: CategoryCard[] = [
  {
    id: 'pipes',
    code: 'CAT-01',
    standard: 'ASTM A312',
    title: 'Pipes & Tubes',
    description: 'Seamless & welded SS 304/316L and aluminum structural tubing.',
    filterKey: 'pipes',
    iconName: 'pipes',
    imageUrl: HERO_IMAGES.pipesWarehouse.src,
  },
  {
    id: 'fittings',
    code: 'CAT-02',
    standard: 'ASME B16.9',
    title: 'Fittings',
    description: 'Elbows, tees, reducers, and forged flanges for high-pressure lines.',
    filterKey: 'fittings',
    iconName: 'fittings',
    imageUrl: HERO_IMAGES.flangesValves.src,
  },
  {
    id: 'sheets',
    code: 'CAT-03',
    standard: 'ASTM A240',
    title: 'Sheets & Plates',
    description: '2B, BA, No.4 brushed stainless and 1050/6061 aluminum plates.',
    filterKey: 'sheets',
    iconName: 'sheets',
    imageUrl: HERO_IMAGES.sheetsPlates.src,
  },
  {
    id: 'bars',
    code: 'CAT-04',
    standard: 'API 598',
    title: 'Valves & Bars',
    description: 'Ball, gate, and butterfly valves alongside round, hex, and flat bars.',
    filterKey: 'bars',
    iconName: 'valves',
    imageUrl: HERO_IMAGES.flangesValves.src,
  },
];

export const PRODUCT_LINES: ProductLine[] = [
  {
    id: 'kb-01',
    code: 'KB-01',
    standard: 'ASTM A312',
    name: 'SS Seamless Pipes',
    category: 'pipes',
    summary: 'Grades 304, 304L, 316L. Sch 10S to Sch 80S, 1/2" to 12" NB.',
    specs: ['SS 304L', 'SS 316L'],
    sizeRange: '1/2" NB to 12" NB (21.3mm – 323.9mm OD), Sch 10S / 40S / 80S',
    grades: ['ASTM A312 TP304', 'TP304L', 'TP316', 'TP316L'],
    finishes: ['Pickled & Annealed', 'Solution Heat-Treated'],
    mtcStandard: 'EN 10204 3.1 Mill Test Certificate',
    applications: ['High-pressure steam headers', 'Chemical process lines', 'Boiler & heat exchanger circuits'],
    imageUrl: HERO_IMAGES.pipesWarehouse.src,
    galleryImages: [HERO_IMAGES.pipesWarehouse.src, HERO_IMAGES.flangesValves.src],
  },
  {
    id: 'kb-02',
    code: 'KB-02',
    standard: 'ASTM A312 / A554',
    name: 'SS Welded & ERW Pipes',
    category: 'pipes',
    summary: 'Process & ornamental tubing in pickled, annealed, or mirror finish.',
    specs: ['SS 304', 'SS 202'],
    sizeRange: '1/2" to 24" NB process pipe; 12mm to 101.6mm OD mechanical tube',
    grades: ['SS 304', 'SS 304L', 'SS 316L', 'SS 202'],
    finishes: ['Pickled Mill Finish', 'No.4 Satin', '600-Grit Mirror'],
    mtcStandard: 'EN 10204 3.1 / Hydrostatic Tested',
    applications: ['Low-pressure fluid transfer', 'Fabrication & handrails', 'Sugar & paper mill piping'],
    imageUrl: HERO_IMAGES.pipesWarehouse.src,
    galleryImages: [HERO_IMAGES.pipesWarehouse.src],
  },
  {
    id: 'kb-03',
    code: 'KB-03',
    standard: 'ASTM A240',
    name: 'SS Sheets & Plates',
    category: 'sheets',
    summary: '0.5mm to 50mm thickness. 2B, BA, No.1 HR, and No.4 satin finishes.',
    specs: ['2B / BA', 'HR PLATE'],
    sizeRange: '0.5mm – 3mm CR Sheets (4x8 ft, 5x10 ft); 4mm – 50mm HR Plates',
    grades: ['AISI 304', '304L', '316L', '310S', '430'],
    finishes: ['2B Cold Rolled', 'BA Bright Annealed', 'No.1 Hot Rolled', 'No.4 PVC-Coated'],
    mtcStandard: 'EN 10204 3.1 with Heat Number Stencil',
    applications: ['Dyeing vats & chemical tanks', 'Industrial cladding', 'Base plates & pressure vessels'],
    imageUrl: HERO_IMAGES.sheetsPlates.src,
    galleryImages: [HERO_IMAGES.sheetsPlates.src],
  },
  {
    id: 'kb-04',
    code: 'KB-04',
    standard: 'ASTM B209',
    name: 'Aluminum Sheets & Plates',
    category: 'sheets',
    summary: 'Commercial 1050/1100, marine 5052, and aerospace-grade 6061-T6.',
    specs: ['6061-T6', '5052-H32'],
    sizeRange: '0.4mm to 25mm thickness; standard 4x8 ft and 4x10 ft sheets + checkered tread',
    grades: ['1050-H14', '1100-H14', '5052-H32', '6061-T6', '5-Bar Tread'],
    finishes: ['Mill Finish', 'Clear Anodized', '5-Bar Diamond Checkered'],
    mtcStandard: 'ASTM B209 Chemical & Tensile Certificate',
    applications: ['Tooling jigs & CNC plates', 'Marine & transport decking', 'Electrical enclosures & busbars'],
    imageUrl: HERO_IMAGES.sheetsPlates.src,
    galleryImages: [HERO_IMAGES.sheetsPlates.src],
  },
  {
    id: 'kb-05',
    code: 'KB-05',
    standard: 'ASTM B241',
    name: 'Aluminum Pipes & Extrusions',
    category: 'pipes',
    summary: 'Round, square, and rectangular hollow sections in 6063-T5 & 6061-T6.',
    specs: ['6063-T5', '6061-T6'],
    sizeRange: '12mm to 150mm OD; wall thickness 1.5mm to 10mm in 3.6m / 6m lengths',
    grades: ['6063-T5', '6063-T6', '6061-T6'],
    finishes: ['Mill Finish', 'Natural Anodized'],
    mtcStandard: 'ASTM B241 Temper & Dimensional Compliance',
    applications: ['Pneumatic air manifolds', 'Industrial machine frames', 'Heat sink & busbar tubing'],
    imageUrl: HERO_IMAGES.pipesWarehouse.src,
    galleryImages: [HERO_IMAGES.pipesWarehouse.src],
  },
  {
    id: 'kb-06',
    code: 'KB-06',
    standard: 'ASTM A403',
    name: 'Butt-Weld Pipe Fittings',
    category: 'fittings',
    summary: '90°/45° elbows, equal & reducing tees, concentric/eccentric reducers.',
    specs: ['WP304L', 'WP316L'],
    sizeRange: '1/2" NB to 16" NB, Sch 10S / Sch 40S / Sch 80S seamless & welded',
    grades: ['ASTM A403 WP304/304L', 'WP316/316L'],
    finishes: ['Sandblasted', 'Pickled Matte', 'Beveled Ends per ASME B16.25'],
    mtcStandard: 'EN 10204 3.1 + PMI Verified',
    applications: ['Process piping turns & branches', 'Refinery & distillery headers', 'High-purity steam networks'],
    imageUrl: HERO_IMAGES.flangesValves.src,
    galleryImages: [HERO_IMAGES.flangesValves.src, HERO_IMAGES.pipesWarehouse.src],
  },
  {
    id: 'kb-07',
    code: 'KB-07',
    standard: 'ANSI B16.5',
    name: 'Industrial Flanges',
    category: 'fittings',
    summary: 'SORF, WNRF, Blind, and Lap Joint flanges in Class 150# and 300#.',
    specs: ['CLASS 150#', 'CLASS 300#'],
    sizeRange: '1/2" NB to 20" NB; Class 150#, 300#, 600#; PN10 / PN16 / PN40',
    grades: ['ASTM A182 F304/304L', 'ASTM A182 F316/316L'],
    finishes: ['Serrated Raised Face (RF)', 'Flat Face (FF)', 'CNC Machined Bore'],
    mtcStandard: 'EN 10204 3.1 Forging Certificate',
    applications: ['Pump & valve tie-ins', 'Vessel nozzle connections', 'Bolted plant maintenance joints'],
    imageUrl: HERO_IMAGES.flangesValves.src,
    galleryImages: [HERO_IMAGES.flangesValves.src],
  },
  {
    id: 'kb-08',
    code: 'KB-08',
    standard: 'ASTM A276',
    name: 'SS Round, Hex & Flat Bars',
    category: 'bars',
    summary: 'Bright drawn and peeled bars for CNC machining and shafting.',
    specs: ['SS 304', 'SS 316'],
    sizeRange: '6mm to 150mm diameter round; 10mm to 50mm hex; 20x5mm to 100x12mm flat',
    grades: ['AISI 304', '304L', '316', '316L', '303 Free-Machining'],
    finishes: ['Cold Drawn Bright (h9)', 'Peeled & Turned', 'Hot Rolled Black'],
    mtcStandard: 'EN 10204 3.1 Chemical & Hardness Report',
    applications: ['CNC turned fasteners & shafts', 'Pump impellers & valve stems', 'Structural brackets & tie rods'],
    imageUrl: HERO_IMAGES.pipesWarehouse.src,
    galleryImages: [HERO_IMAGES.pipesWarehouse.src, HERO_IMAGES.flangesValves.src],
  },
  {
    id: 'kb-09',
    code: 'KB-09',
    standard: 'CF8M / CF8',
    name: 'Industrial Valves',
    category: 'bars',
    summary: '2-piece/3-piece ball valves, gate, globe, and wafer butterfly valves.',
    specs: ['PTFE SEAT', 'FLANGED'],
    sizeRange: '1/4" to 8" (Screwed BSP/NPT, Socket-Weld, and ANSI 150# Flanged)',
    grades: ['CF8M (SS 316)', 'CF8 (SS 304)', 'WCB / SS Trim'],
    finishes: ['Investment Cast Body', 'RTFE / PTFE Seated', 'API 598 Hydro-Tested'],
    mtcStandard: 'API 598 Pressure & Leak Test Certificate',
    applications: ['Chemical dosing isolation', 'Steam & condensate control', 'Automated pneumatic actuation'],
    imageUrl: HERO_IMAGES.flangesValves.src,
    galleryImages: [HERO_IMAGES.flangesValves.src],
  },
  {
    id: 'kb-10',
    code: 'KB-10',
    standard: '3A / DIN 11850',
    name: 'Sanitary & Dairy Fittings',
    category: 'fittings',
    summary: 'Tri-clamp ferrules, SMS unions, and hygienic bends for food & pharma.',
    specs: ['TRI-CLAMP', 'FOOD GRADE'],
    sizeRange: '1/2" OD to 4" OD (SMS, DIN 11850, and ASME BPE standards)',
    grades: ['SS 304L', 'SS 316L', 'Silicone / EPDM / PTFE Gaskets'],
    finishes: ['Internal ID Mirror Polish (Ra <= 0.4 um)', 'External Satin'],
    mtcStandard: '3A Sanitary & FDA Elastomer Traceability',
    applications: ['Dairy & beverage pasteurizers', 'Pharmaceutical CIP/SIP skids', 'Edible oil & bottling lines'],
    imageUrl: HERO_IMAGES.flangesValves.src,
    galleryImages: [HERO_IMAGES.flangesValves.src],
  },
];

export const INDUSTRIES: IndustrySector[] = [
  {
    id: 'ind-textiles',
    title: 'Textiles',
    description: 'Corrosion-resistant SS 316L dyeing vats, steam headers, and chemical dosing lines.',
    recommendedCategory: 'pipes',
    keyAlloys: 'SS 316L / Sch 40S Pipes & CF8M Valves',
    iconName: 'textiles',
  },
  {
    id: 'ind-sugar',
    title: 'Sugar Mills',
    description: 'Heavy-wall heat exchanger tubes, evaporator plates, and high-pressure steam valves.',
    recommendedCategory: 'fittings',
    keyAlloys: 'ASTM A312 Seamless & ANSI 300# Flanges',
    iconName: 'sugar',
  },
  {
    id: 'ind-food',
    title: 'Food & Beverage',
    description: 'Hygienic 3A sanitary tubing, tri-clamp fittings, and mirror-finish tankage sheets.',
    recommendedCategory: 'sheets',
    keyAlloys: '3A Tri-Clamp Fittings & 2B/BA Sheets',
    iconName: 'food',
  },
  {
    id: 'ind-power',
    title: 'Power & Cement',
    description: 'High-temperature stainless plates, structural aluminum busbars, and ANSI flanges.',
    recommendedCategory: 'bars',
    keyAlloys: '310S Plates, 6061-T6 Bars & F316 Flanges',
    iconName: 'power',
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Send BOQ or Specs',
    description: 'Share your material grade, dimensions, and quantity via our RFQ desk or WhatsApp.',
  },
  {
    number: '02',
    title: 'Same-Day Quote',
    description: 'Receive a formal itemized quotation with stock availability and MTC confirmation.',
  },
  {
    number: '03',
    title: 'Quality Inspection',
    description: 'Materials are verified for heat number traceability, thickness, and surface finish.',
  },
  {
    number: '04',
    title: 'Factory Dispatch',
    description: 'Loaded and dispatched to your plant within 24 hours with full documentation.',
  },
];

export const CLIENT_NAMES = [
  'GUL AHMED TEXTILE',
  'AL-NOOR SUGAR',
  'ENGRO FOODS',
  'LUCKY CEMENT',
  'HUBCO POWER',
] as const;

export const QUICK_QUOTE_OPTIONS = [
  'SS 304 / 304L Seamless Pipe',
  'SS 316 / 316L Sheet & Plate',
  'Aluminum 6061-T6 Bar / Plate',
  'SS 316 Butt-Weld Fittings',
  'Industrial Flanges & Valves',
  'SS Welded & ERW Pipes (ASTM A554)',
  'Aluminum Pipes & Extrusions (6063/6061)',
  'SS Round, Hex & Flat Bars (ASTM A276)',
  'Sanitary & Dairy Tri-Clamp Fittings',
] as const;
