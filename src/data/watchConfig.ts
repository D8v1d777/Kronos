export interface WatchConfiguration {
  id: string;
  name: string;
  reference: string;
  material: keyof typeof import('../three/shaders/watchCaseMaterial').caseMaterials;
  strapType: 'link' | 'leather' | 'rubber' | 'nato';
  dialColor: string;
  complications: string[];
  waterResistance: string;
  caseSize: string;
  thickness: string;
  movement: string;
  powerReserve: string;
  price: string;
  description: string;
}

export const watchCollection: WatchConfiguration[] = [
  {
    id: 'reference-titanium',
    name: 'Reference One',
    reference: 'KR-01-TI',
    material: 'titanium',
    strapType: 'link',
    dialColor: '#0A0A1A',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date'],
    waterResistance: '100m',
    caseSize: '41mm',
    thickness: '12.3mm',
    movement: 'Automatic Cal. KR-321',
    powerReserve: '72h',
    price: '$18,500',
    description: 'The founding expression of Kronos philosophy — grade 5 titanium, sandblasted and polished, with integrated link bracelet.',
  },
  {
    id: 'reference-gold',
    name: 'Reference One Gold',
    reference: 'KR-01-AU',
    material: 'gold',
    strapType: 'leather',
    dialColor: '#1A1A2E',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date', 'Moon Phase'],
    waterResistance: '50m',
    caseSize: '40mm',
    thickness: '11.8mm',
    movement: 'Automatic Cal. KR-321-MP',
    powerReserve: '72h',
    price: '$42,000',
    description: '18k yellow gold case with alligator strap, midnight blue dial with applied gold indices. Moon phase at 6 o\'clock.',
  },
  {
    id: 'reference-ceramic',
    name: 'Reference One Ceramic',
    reference: 'KR-01-CE',
    material: 'ceramic',
    strapType: 'rubber',
    dialColor: '#0D0D0D',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date', 'Chronograph'],
    waterResistance: '200m',
    caseSize: '43mm',
    thickness: '13.5mm',
    movement: 'Automatic Cal. KR-440',
    powerReserve: '68h',
    price: '$24,000',
    description: 'High-tech zirconium oxide ceramic case, matte black dial with Super-LumiNova. Integrated rubber strap for extreme conditions.',
  },
  {
    id: 'reference-steel',
    name: 'Reference One Steel',
    reference: 'KR-01-SS',
    material: 'steel',
    strapType: 'link',
    dialColor: '#15181D',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date', 'GMT'],
    waterResistance: '150m',
    caseSize: '42mm',
    thickness: '12.8mm',
    movement: 'Automatic Cal. KR-321-GMT',
    powerReserve: '70h',
    price: '$21,000',
    description: '904L stainless steel with ceramic bezel insert. True GMT with independent hour hand. Blue/black ceramic bezel.',
  },
  {
    id: 'reference-platinum',
    name: 'Reference One Platinum',
    reference: 'KR-01-PT',
    material: 'platinum',
    strapType: 'leather',
    dialColor: '#0F0F12',
    complications: ['Hours', 'Minutes', 'Seconds', 'Perpetual Calendar'],
    waterResistance: '30m',
    caseSize: '41mm',
    thickness: '12.5mm',
    movement: 'Automatic Cal. KR-580-QP',
    powerReserve: '65h',
    price: '$89,000',
    description: '950 platinum case with salmon dial. Perpetual calendar with day, date, month, leap year, moon phase. Limited to 50 pieces.',
  },
  {
    id: 'reference-titanium-dlc',
    name: 'Reference One DLC',
    reference: 'KR-01-DLC',
    material: 'titanium',
    strapType: 'nato',
    dialColor: '#0A0A0A',
    complications: ['Hours', 'Minutes', 'Seconds', 'Date'],
    waterResistance: '100m',
    caseSize: '41mm',
    thickness: '12.3mm',
    movement: 'Automatic Cal. KR-321',
    powerReserve: '72h',
    price: '$19,500',
    description: 'Grade 5 titanium with diamond-like carbon coating. Stealth aesthetic with technical NATO strap. Anti-reflective sapphire.',
  },
];