import { InputParams, AmortizationRow } from './types';

function getPeriodsPerYear(freq: InputParams['paymentFrequency']): number {
  switch (freq) {
    case 'monthly': return 12;
    case 'quarterly': return 4;
    case 'semiannual': return 2;
    case 'annual': return 1;
  }
}

export function computeAmortization(params: InputParams): AmortizationRow[] {
  const principal = params.propertyValue - params.downPayment;
  if (principal <= 0) return [];

  const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
  const periodicRate = params.annualRate / 100 / periodsPerYear;
  const n = params.installments;
  const inflationPerPeriod = params.inflationRate / 100 / periodsPerYear;

  const rows: AmortizationRow[] = [];
  let remainingBalance = principal;
  let totalPaid = 0;
  let totalInterest = 0;
  let totalPrincipalPaid = 0;

  if (params.amortizationMethod === 'french') {
    // Rata costante (ammortamento alla francese)
    let payment: number;
    if (periodicRate === 0) {
      payment = principal / n;
    } else {
      payment = principal * periodicRate / (1 - Math.pow(1 + periodicRate, -n));
    }

    for (let i = 1; i <= n; i++) {
      const interest = remainingBalance * periodicRate;
      const principalPortion = payment - interest;
      remainingBalance = Math.max(0, remainingBalance - principalPortion);
      totalPaid += payment;
      totalInterest += interest;
      totalPrincipalPaid += principalPortion;

      const deflator = Math.pow(1 + inflationPerPeriod, i);

      rows.push({
        period: i,
        payment: round2(payment),
        principal: round2(principalPortion),
        interest: round2(interest),
        remainingBalance: round2(remainingBalance),
        totalPaidSoFar: round2(totalPaid),
        totalInterestSoFar: round2(totalInterest),
        totalPrincipalSoFar: round2(totalPrincipalPaid),
        realPayment: round2(payment / deflator),
        realRemainingBalance: round2(remainingBalance / deflator),
      });
    }
  } else {
    // Quota capitale costante (ammortamento all'italiana)
    const constantPrincipal = principal / n;

    for (let i = 1; i <= n; i++) {
      const interest = remainingBalance * periodicRate;
      const payment = constantPrincipal + interest;
      remainingBalance = Math.max(0, remainingBalance - constantPrincipal);
      totalPaid += payment;
      totalInterest += interest;
      totalPrincipalPaid += constantPrincipal;

      const deflator = Math.pow(1 + inflationPerPeriod, i);

      rows.push({
        period: i,
        payment: round2(payment),
        principal: round2(constantPrincipal),
        interest: round2(interest),
        remainingBalance: round2(remainingBalance),
        totalPaidSoFar: round2(totalPaid),
        totalInterestSoFar: round2(totalInterest),
        totalPrincipalSoFar: round2(totalPrincipalPaid),
        realPayment: round2(payment / deflator),
        realRemainingBalance: round2(remainingBalance / deflator),
      });
    }
  }

  return rows;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getPeriodicLabel(freq: InputParams['paymentFrequency']): string {
  switch (freq) {
    case 'monthly': return 'Mese';
    case 'quarterly': return 'Trimestre';
    case 'semiannual': return 'Semestre';
    case 'annual': return 'Anno';
  }
}

export { getPeriodsPerYear };
