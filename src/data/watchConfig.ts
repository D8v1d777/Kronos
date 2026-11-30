export interface CaseMaterial {
  name: string;
  color: string;
  roughness: number;
  metalness: number;
  clearcoat: number;
  price: number;
}

export interface StrapConfig {
  link: Record<string, unknown>;
  leather: { colors: string[] };
  rubber: { colors: string[] };
  nato: { patterns: string[] };
}

export interface WatchSpecs {
  case: { diameter: number; thickness: number; waterResistance: string };
  movement: { type: string; powerReserve: string; accuracy: string };
  sensors: string[];
  battery: { life: string; charging: string };
  crystal: string;
  lume: string;
}

export interface WatchConfig {
  caseMaterials: Record<string, CaseMaterial>;
  straps: StrapConfig;
  specs: WatchSpecs;
  pricing: { base: number; currency: string };
  craftSteps: Array<{ step: string; title: string; desc: string }>;
}

export const watchConfig: WatchConfig = {
  caseMaterials: {
    titanium: { name: 'Titanium', color: '#B8B4AF', roughness: 0.35, metalness: 0.9, clearcoat: 0.1, price: 0 },
    steel: { name: 'Stainless Steel', color: '#E8E6E3', roughness: 0.15, metalness: 1.0, clearcoat: 0.3, price: 200 },
    gold: { name: '18K Gold', color: '#D4BA7A', roughness: 0.1, metalness: 1.0, clearcoat: 0.5, price: 8000 },
    ceramic: { name: 'Ceramic', color: '#1A1A1A', roughness: 0.02, metalness: 0.0, clearcoat: 1.0, price: 1200 },
  },
  straps: {
    link: { titanium: {}, steel: {}, gold: {} },
    leather: { colors: ['Obsidian', 'Midnight', 'Cognac', 'Sand', 'Forest'] },
    rubber: { colors: ['Black', 'Navy', 'Olive', 'Orange'] },
    nato: { patterns: ['Classic', 'Striped', 'Herringbone'] },
  },
  specs: {
    case: { diameter: 42, thickness: 11.2, waterResistance: '100m' },
    movement: { type: 'Automatic', powerReserve: '72h', accuracy: '-3/+5 sec/day' },
    sensors: ['Heart Rate', 'SpO2', 'ECG', 'Temperature', 'Compass', 'Barometer'],
    battery: { life: '14 days', charging: 'Wireless 30min to 80%' },
    crystal: 'Sapphire with AR coating (double-sided)',
    lume: 'Super-LumiNova C3 (hands) / BGW9 (indices)',
  },
  pricing: { base: 4200, currency: 'USD' },
  craftSteps: [
    { step: '01', title: 'FORGING', desc: 'Grade 5 titanium billet forged at 950°C. Grain structure aligned for maximum strength-to-weight.' },
    { step: '02', title: 'MACHINING', desc: '5-axis CNC mills case to 0.005mm tolerance. Crown guards, lugs, bezel cut in single setup.' },
    { step: '03', title: 'FINISHING', desc: 'Satin brushing on verticals, mirror polish on bevels. Each surface hand-inspected under 10x loupe.' },
    { step: '04', title: 'DIAL MAKING', desc: 'Brass base → galvanic treatment → sunburst engine-turning → appliqué indices → lume fill.' },
    { step: '05', title: 'ASSEMBLY', desc: 'Movement seated, hands pressed, crystal sealed. Pressure tested to 125% rated depth.' },
    { step: '06', title: 'REGULATION', desc: '7-position timing adjustment. COSC-grade accuracy verified. Final QC: 14-day wear test.' },
  ],
} as const;

export type CaseMaterialKey = keyof typeof watchConfig.caseMaterials;
export type StrapTypeKey = keyof typeof watchConfig.straps;