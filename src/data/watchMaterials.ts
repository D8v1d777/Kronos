/**
 * Watch Material & Strap Configuration
 * Used by Timepiece, Configurator, and MaterialSelector components
 */

export interface CaseMaterial {
  key: string;
  name: string;
  description: string;
  price: number;
  color: string;
  roughness: number;
  metalness: number;
}

export interface StrapOption {
  key: string;
  label: string;
  colors?: string[];
  patterns?: string[];
}

export interface StrapType {
  key: string;
  name: string;
  options: StrapOption[];
}

export interface WatchSpecs {
  case: {
    diameter: number;
    thickness: number;
    waterResistance: string;
    material: string;
  };
  movement: {
    type: string;
    powerReserve: string;
    accuracy: string;
  };
  crystal: string;
  lume: string;
  sensors: string[];
}

export interface CraftStep {
  step: number;
  title: string;
  desc: string;
}

export interface Pricing {
  base: number;
  caseMaterials: Record<string, number>;
}

export const caseMaterials: Record<string, CaseMaterial> = {
  titanium: {
    key: 'titanium',
    name: 'Grade 5 Titanium',
    description: 'Aerospace-grade, sandblasted and polished',
    price: 0,
    color: '#B8B4AF',
    roughness: 0.4,
    metalness: 0.7,
  },
  gold: {
    key: 'gold',
    name: '18k Yellow Gold',
    description: 'Warm, rich hue with exceptional density',
    price: 23500,
    color: '#D4BA7A',
    roughness: 0.2,
    metalness: 0.95,
  },
  ceramic: {
    key: 'ceramic',
    name: 'Zirconium Oxide Ceramic',
    description: 'High-tech, scratch-proof, lightweight',
    price: 5500,
    color: '#0D0D0D',
    roughness: 0.1,
    metalness: 0.05,
  },
  steel: {
    key: 'steel',
    name: '904L Stainless Steel',
    description: 'Corrosion-resistant, surgical-grade alloy',
    price: 2500,
    color: '#C9C4BB',
    roughness: 0.3,
    metalness: 0.8,
  },
  platinum: {
    key: 'platinum',
    name: '950 Platinum',
    description: 'Rare, dense, naturally white precious metal',
    price: 70500,
    color: '#E8E6E3',
    roughness: 0.15,
    metalness: 0.9,
  },
  'titanium-dlc': {
    key: 'titanium-dlc',
    name: 'Titanium DLC',
    description: 'Diamond-like carbon coating, stealth finish',
    price: 1000,
    color: '#0A0A0A',
    roughness: 0.25,
    metalness: 0.6,
  },
};

export const strapTypes: StrapType[] = [
  {
    key: 'link',
    name: 'Link Bracelet',
    options: [
      { key: 'titanium', label: 'Titanium' },
      { key: 'gold', label: 'Gold' },
      { key: 'steel', label: 'Steel' },
      { key: 'two-tone', label: 'Two-Tone' },
    ],
  },
  {
    key: 'leather',
    name: 'Leather Strap',
    options: [
      { key: 'black', label: 'Black Alligator', colors: ['Black', 'Midnight', 'Onyx'] },
      { key: 'brown', label: 'Brown Alligator', colors: ['Cognac', 'Tobacco', 'Chestnut'] },
      { key: 'blue', label: 'Blue Alligator', colors: ['Navy', 'Midnight', 'Cobalt'] },
      { key: 'green', label: 'Green Alligator', colors: ['Forest', 'Olive', 'Emerald'] },
    ],
  },
  {
    key: 'rubber',
    name: 'Rubber Strap',
    options: [
      { key: 'black', label: 'Black', colors: ['Black', 'Stealth'] },
      { key: 'blue', label: 'Blue', colors: ['Navy', 'Ocean'] },
      { key: 'orange', label: 'Orange', colors: ['Volcano', 'Safety'] },
      { key: 'white', label: 'White', colors: ['Arctic', 'Pearl'] },
    ],
  },
  {
    key: 'nato',
    name: 'NATO Strap',
    options: [
      { key: 'black-grey', label: 'Black/Grey', patterns: ['Classic', 'Striped'] },
      { key: 'navy-white', label: 'Navy/White', patterns: ['Classic', 'Striped'] },
      { key: 'green-black', label: 'Green/Black', patterns: ['Classic', 'Striped'] },
      { key: 'sand-khaki', label: 'Sand/Khaki', patterns: ['Classic', 'Striped'] },
    ],
  },
];

export const specs: WatchSpecs = {
  case: {
    diameter: 41,
    thickness: 12.3,
    waterResistance: '100m / 10 ATM',
    material: 'Grade 5 Titanium (default)',
  },
  movement: {
    type: 'Automatic Cal. KR-321',
    powerReserve: '72h',
    accuracy: '-3/+5 sec/day',
  },
  crystal: 'Sapphire, Double AR Coating',
  lume: 'Super-LumiNova C3 / BGW9',
  sensors: ['Heart Rate', 'HRV', 'SpO2', 'Temperature', 'ECG'],
};

export const craftSteps: CraftStep[] = [
  {
    step: 1,
    title: 'BILLET SELECTION',
    desc: 'Each case begins as a solid billet of grade 5 titanium, certified to AMS 4928. We verify grain structure and chemical composition before a single chip is cut.',
  },
  {
    step: 2,
    title: '5-AXIS MACHINING',
    desc: '96 hours of continuous milling on Hermle C650 centers. Tolerances held to ±0.005mm. The case emerges complete — no welding, no assembly lines.',
  },
  {
    step: 3,
    title: 'HAND FINISHING',
    desc: 'Master artisans apply circular graining, linear brushing, and polished bevels by hand. Each surface transition is inspected under 20x magnification.',
  },
  {
    step: 4,
    title: 'MOVEMENT INTEGRATION',
    desc: 'The KR-321 automatic calibre is regulated in six positions. Rotor inertia optimized for the titanium case mass. Amplitude verified at 310°.',
  },
  {
    step: 5,
    title: 'SEALING & TESTING',
    desc: 'Helium leak testing at 12.5 bar. Thermal shock cycling from -20°C to +60°C. Every piece exceeds ISO 22810 before it leaves the manufacture.',
  },
];

export const pricing: Pricing = {
  base: 18500,
  caseMaterials: {
    titanium: 0,
    gold: 23500,
    ceramic: 5500,
    steel: 2500,
    platinum: 70500,
    'titanium-dlc': 1000,
  },
};