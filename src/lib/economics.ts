export type LandUnit = 'bigha' | 'decimal' | 'acre' | 'hectare';

export interface FarmBudgetInput {
  cropNameBn: string;
  cropNameEn: string;
  landArea: number;
  landUnit: LandUnit;
  seedCostBdt: number;
  fertilizerCostBdt: number;
  laborCostBdt: number;
  irrigationCostBdt: number;
  transportCostBdt: number;
  otherCostBdt: number;
  expectedYieldKg: number;
  estimatedSellingPricePerKgBdt: number;
}

export interface FarmBudgetResult {
  areaInDecimals: number;
  areaInBigha: number;
  areaInHectares: number;
  totalCostBdt: number;
  costPerBighaBdt: number;
  costPerDecimalBdt: number;
  expectedRevenueBdt: number;
  netProfitBdt: number;
  profitMarginPercent: number;
  roiPercent: number;
  breakEvenPricePerKgBdt: number;
  breakEvenPricePerMaundBdt: number;
  estimatedPricePerMaundBdt: number;
  yieldPerBighaKg: number;
  yieldInMaund: number;
  isProfitable: boolean;
}

export const DECIMALS_PER_BIGHA = 33;
export const DECIMALS_PER_ACRE = 100;
export const DECIMALS_PER_HECTARE = 247.105;
export const KG_PER_MAUND = 40;

export function toDecimals(value: number, unit: LandUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  switch (unit) {
    case 'decimal':
      return value;
    case 'bigha':
      return value * DECIMALS_PER_BIGHA;
    case 'acre':
      return value * DECIMALS_PER_ACRE;
    case 'hectare':
      return value * DECIMALS_PER_HECTARE;
  }
}

export function fromDecimals(decimals: number, targetUnit: LandUnit): number {
  if (!Number.isFinite(decimals) || decimals < 0) return 0;
  switch (targetUnit) {
    case 'decimal':
      return decimals;
    case 'bigha':
      return decimals / DECIMALS_PER_BIGHA;
    case 'acre':
      return decimals / DECIMALS_PER_ACRE;
    case 'hectare':
      return decimals / DECIMALS_PER_HECTARE;
  }
}

export function clampNonNegative(value: number): number {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function calculateFarmBudget(input: FarmBudgetInput): FarmBudgetResult {
  const areaInDecimals = Math.max(0.01, toDecimals(input.landArea, input.landUnit));
  const areaInBigha = fromDecimals(areaInDecimals, 'bigha');
  const areaInHectares = fromDecimals(areaInDecimals, 'hectare');

  const seed = clampNonNegative(input.seedCostBdt);
  const fertilizer = clampNonNegative(input.fertilizerCostBdt);
  const labor = clampNonNegative(input.laborCostBdt);
  const irrigation = clampNonNegative(input.irrigationCostBdt);
  const transport = clampNonNegative(input.transportCostBdt);
  const other = clampNonNegative(input.otherCostBdt);

  const totalCostBdt = seed + fertilizer + labor + irrigation + transport + other;
  const expectedYieldKg = clampNonNegative(input.expectedYieldKg);
  const pricePerKg = clampNonNegative(input.estimatedSellingPricePerKgBdt);

  const expectedRevenueBdt = expectedYieldKg * pricePerKg;
  const netProfitBdt = expectedRevenueBdt - totalCostBdt;
  const profitMarginPercent =
    expectedRevenueBdt > 0 ? (netProfitBdt / expectedRevenueBdt) * 100 : 0;
  const roiPercent = totalCostBdt > 0 ? (netProfitBdt / totalCostBdt) * 100 : 0;

  const breakEvenPricePerKgBdt =
    expectedYieldKg > 0 ? totalCostBdt / expectedYieldKg : 0;
  const breakEvenPricePerMaundBdt = breakEvenPricePerKgBdt * KG_PER_MAUND;
  const estimatedPricePerMaundBdt = pricePerKg * KG_PER_MAUND;

  const costPerBighaBdt = areaInBigha > 0 ? totalCostBdt / areaInBigha : 0;
  const costPerDecimalBdt = areaInDecimals > 0 ? totalCostBdt / areaInDecimals : 0;
  const yieldPerBighaKg = areaInBigha > 0 ? expectedYieldKg / areaInBigha : 0;
  const yieldInMaund = expectedYieldKg / KG_PER_MAUND;

  return {
    areaInDecimals: Number(areaInDecimals.toFixed(2)),
    areaInBigha: Number(areaInBigha.toFixed(2)),
    areaInHectares: Number(areaInHectares.toFixed(3)),
    totalCostBdt: Math.round(totalCostBdt),
    costPerBighaBdt: Math.round(costPerBighaBdt),
    costPerDecimalBdt: Math.round(costPerDecimalBdt),
    expectedRevenueBdt: Math.round(expectedRevenueBdt),
    netProfitBdt: Math.round(netProfitBdt),
    profitMarginPercent: Number(profitMarginPercent.toFixed(1)),
    roiPercent: Number(roiPercent.toFixed(1)),
    breakEvenPricePerKgBdt: Number(breakEvenPricePerKgBdt.toFixed(2)),
    breakEvenPricePerMaundBdt: Math.round(breakEvenPricePerMaundBdt),
    estimatedPricePerMaundBdt: Math.round(estimatedPricePerMaundBdt),
    yieldPerBighaKg: Math.round(yieldPerBighaKg),
    yieldInMaund: Number(yieldInMaund.toFixed(1)),
    isProfitable: netProfitBdt >= 0,
  };
}

export interface CropPresetScenario {
  id: string;
  cropNameBn: string;
  cropNameEn: string;
  seasonBn: string;
  seasonEn: string;
  /** Standard reference costs per 1 bigha (33 decimals) - illustrative sample assumptions */
  perBigha: Omit<FarmBudgetInput, 'cropNameBn' | 'cropNameEn' | 'landArea' | 'landUnit'>;
}

export const BANGLADESH_CROP_SCENARIOS: CropPresetScenario[] = [
  {
    id: 'boro-brri89',
    cropNameBn: 'বোরো ধান (ব্রি ধান-৮৯)',
    cropNameEn: 'Boro Rice (BRRI dhan89)',
    seasonBn: 'বোরো মৌসুম',
    seasonEn: 'Boro Season',
    perBigha: {
      seedCostBdt: 1200,
      fertilizerCostBdt: 4800,
      laborCostBdt: 8500,
      irrigationCostBdt: 4200,
      transportCostBdt: 1400,
      otherCostBdt: 1100,
      expectedYieldKg: 960,
      estimatedSellingPricePerKgBdt: 33,
    },
  },
  {
    id: 'potato-cardinal',
    cropNameBn: 'আলু (কার্ডিনাল / ডায়মন্ড)',
    cropNameEn: 'Potato (Cardinal / Diamant)',
    seasonBn: 'রবি মৌসুম',
    seasonEn: 'Rabi Season',
    perBigha: {
      seedCostBdt: 11500,
      fertilizerCostBdt: 6400,
      laborCostBdt: 7800,
      irrigationCostBdt: 2100,
      transportCostBdt: 2400,
      otherCostBdt: 2200,
      expectedYieldKg: 2800,
      estimatedSellingPricePerKgBdt: 20,
    },
  },
  {
    id: 'maize-hybrid',
    cropNameBn: 'হাইব্রিড ভুট্টা (বারি হাইব্রিড-৯)',
    cropNameEn: 'Hybrid Maize (BARI Hybrid-9)',
    seasonBn: 'রবি / খরিফ-১',
    seasonEn: 'Rabi / Kharif-1',
    perBigha: {
      seedCostBdt: 2600,
      fertilizerCostBdt: 5200,
      laborCostBdt: 5800,
      irrigationCostBdt: 2400,
      transportCostBdt: 1500,
      otherCostBdt: 1200,
      expectedYieldKg: 1150,
      estimatedSellingPricePerKgBdt: 29,
    },
  },
  {
    id: 'mustard-bari14',
    cropNameBn: 'সরিষা (বারি সরিষা-১৪)',
    cropNameEn: 'Mustard (BARI Sarisha-14)',
    seasonBn: 'রবি মৌসুম',
    seasonEn: 'Rabi Season',
    perBigha: {
      seedCostBdt: 450,
      fertilizerCostBdt: 2100,
      laborCostBdt: 3400,
      irrigationCostBdt: 900,
      transportCostBdt: 650,
      otherCostBdt: 500,
      expectedYieldKg: 210,
      estimatedSellingPricePerKgBdt: 82,
    },
  },
];

export function scaleScenarioToLand(
  scenario: CropPresetScenario,
  landArea: number,
  landUnit: LandUnit
): FarmBudgetInput {
  const bighaFactor = Math.max(0.1, fromDecimals(toDecimals(landArea, landUnit), 'bigha'));
  const p = scenario.perBigha;
  return {
    cropNameBn: scenario.cropNameBn,
    cropNameEn: scenario.cropNameEn,
    landArea,
    landUnit,
    seedCostBdt: Math.round(p.seedCostBdt * bighaFactor),
    fertilizerCostBdt: Math.round(p.fertilizerCostBdt * bighaFactor),
    laborCostBdt: Math.round(p.laborCostBdt * bighaFactor),
    irrigationCostBdt: Math.round(p.irrigationCostBdt * bighaFactor),
    transportCostBdt: Math.round(p.transportCostBdt * bighaFactor),
    otherCostBdt: Math.round(p.otherCostBdt * bighaFactor),
    expectedYieldKg: Math.round(p.expectedYieldKg * bighaFactor),
    estimatedSellingPricePerKgBdt: p.estimatedSellingPricePerKgBdt,
  };
}
