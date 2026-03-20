import { InputParams, TaxBreakdown, IrpefBracketDetail } from './types';

// Scaglioni IRPEF 2024-2025 (3 scaglioni)
const IRPEF_BRACKETS = [
  { min: 0, max: 28000, rate: 0.23 },
  { min: 28000, max: 50000, rate: 0.35 },
  { min: 50000, max: Infinity, rate: 0.43 },
];

export function computeIrpef(taxableIncome: number): { total: number; details: IrpefBracketDetail[] } {
  const details: IrpefBracketDetail[] = [];
  let totalTax = 0;
  let remaining = taxableIncome;

  for (const bracket of IRPEF_BRACKETS) {
    const bracketWidth = bracket.max === Infinity ? remaining : bracket.max - bracket.min;
    const taxableInBracket = Math.min(Math.max(0, remaining), bracketWidth);
    const tax = taxableInBracket * bracket.rate;
    totalTax += tax;
    remaining -= taxableInBracket;

    if (taxableInBracket > 0) {
      details.push({
        bracket: bracket.max === Infinity
          ? `Oltre €${bracket.min.toLocaleString('it-IT')}`
          : `€${bracket.min.toLocaleString('it-IT')} - €${bracket.max.toLocaleString('it-IT')}`,
        rate: bracket.rate * 100,
        taxableInBracket: Math.round(taxableInBracket * 100) / 100,
        tax: Math.round(tax * 100) / 100,
      });
    }

    if (remaining <= 0) break;
  }

  return { total: Math.round(totalTax * 100) / 100, details };
}

export function computeIrpefMarginal(baseIncome: number, additionalIncome: number): { total: number; details: IrpefBracketDetail[] } {
  // Calcola IRPEF marginale: differenza tra IRPEF su (base + additional) e IRPEF su base
  const irpefWithout = computeIrpef(baseIncome);
  const irpefWith = computeIrpef(baseIncome + additionalIncome);

  const marginalTax = Math.round((irpefWith.total - irpefWithout.total) * 100) / 100;

  // Calcola dettaglio scaglioni solo sulla parte aggiuntiva
  const details: IrpefBracketDetail[] = [];
  let positionBefore = baseIncome;
  let remaining = additionalIncome;

  for (const bracket of IRPEF_BRACKETS) {
    if (positionBefore >= bracket.max) continue;

    const startInBracket = Math.max(positionBefore, bracket.min);
    const endInBracket = bracket.max === Infinity ? startInBracket + remaining : Math.min(startInBracket + remaining, bracket.max);
    const taxableInBracket = endInBracket - startInBracket;

    if (taxableInBracket > 0) {
      const tax = taxableInBracket * bracket.rate;
      details.push({
        bracket: bracket.max === Infinity
          ? `Oltre €${bracket.min.toLocaleString('it-IT')}`
          : `€${bracket.min.toLocaleString('it-IT')} - €${bracket.max.toLocaleString('it-IT')}`,
        rate: bracket.rate * 100,
        taxableInBracket: Math.round(taxableInBracket * 100) / 100,
        tax: Math.round(tax * 100) / 100,
      });
      remaining -= taxableInBracket;
    }

    if (remaining <= 0) break;
  }

  return { total: marginalTax, details };
}

export function computeNotaryFees(propertyValue: number): number {
  // Stima orientativa onorario notarile
  if (propertyValue <= 100000) return 2000;
  if (propertyValue <= 200000) return 2500;
  if (propertyValue <= 500000) return 3500;
  if (propertyValue <= 1000000) return 5000;
  return 7000;
}

export function computeTaxes(params: InputParams, totalInterest: number): TaxBreakdown {
  const { propertyValue, propertyType, annualIncome } = params;

  // Imposta di registro
  // Prima casa: 2% del valore catastale (approssimato come 5.5% * rendita catastale * 115.5)
  // Seconda casa: 9% del valore catastale
  // Per semplicità usiamo il prezzo di vendita come base
  const registrationRate = propertyType === 'prima_casa' ? 0.02 : 0.09;
  const registrationTax = Math.max(1000, Math.round(propertyValue * registrationRate));

  // Imposta catastale: €50 fissi
  const cadastralTax = 50;

  // Imposta ipotecaria: €50 fissi
  const mortgageTax = 50;

  // Spese notarili
  const notaryFees = computeNotaryFees(propertyValue);

  // IRPEF sugli interessi per il venditore (reddito da capitale)
  // Gli interessi percepiti dal venditore nella riserva di proprietà
  // sono tassati come reddito diverso/capitale
  const irpefResult = computeIrpefMarginal(annualIncome, totalInterest);

  const totalBuyerCosts = registrationTax + cadastralTax + mortgageTax + notaryFees;
  const totalSellerTax = irpefResult.total;

  return {
    irpefOnInterest: irpefResult.total,
    irpefDetails: irpefResult.details,
    registrationTax,
    cadastralTax,
    mortgageTax,
    notaryFees,
    totalBuyerCosts,
    totalSellerTax,
  };
}
