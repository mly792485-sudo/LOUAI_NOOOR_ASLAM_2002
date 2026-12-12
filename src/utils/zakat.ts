export const GOLD_NISAB_GRAMS = 85;
export const SILVER_NISAB_GRAMS = 595;

export interface ZakatCalculationInput {
  cash: number;
  goldWeight: number;
  goldPricePerGram: number;
  debts: number;
  nisabPricePerGram: number;
  nisabMode: 'gold' | 'silver';
}

export interface ZakatCalculationResult {
  goldValue: number;
  netWealth: number;
  nisab: number;
  eligible: boolean;
  zakat: number;
}

export function calculateZakat(input: ZakatCalculationInput): ZakatCalculationResult {
  const safe = (value: number) => Number.isFinite(value) && value > 0 ? value : 0;
  const cash = safe(input.cash);
  const goldValue = safe(input.goldWeight) * safe(input.goldPricePerGram);
  const debts = safe(input.debts);
  const nisabGrams = input.nisabMode === 'silver' ? SILVER_NISAB_GRAMS : GOLD_NISAB_GRAMS;
  const nisab = nisabGrams * safe(input.nisabPricePerGram);
  const netWealth = Math.max(0, cash + goldValue - debts);
  const eligible = nisab > 0 && netWealth >= nisab;
  return { goldValue, netWealth, nisab, eligible, zakat: eligible ? netWealth * 0.025 : 0 };
}
