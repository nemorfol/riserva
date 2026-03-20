import { AmortizationRow, InvestmentRow, TaxBreakdown, SimulationSummary, InputParams } from './types';
import { getPeriodicLabel } from './amortization';

function toCsvValue(v: string | number): string {
  const s = String(v);
  if (s.includes(';') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function numIt(n: number): string {
  return n.toFixed(2).replace('.', ',');
}

export function exportCsv(
  params: InputParams,
  schedule: AmortizationRow[],
  investment: InvestmentRow[],
  taxes: TaxBreakdown,
  summary: SimulationSummary
): void {
  const periodLabel = getPeriodicLabel(params.paymentFrequency);
  const lines: string[] = [];

  // Sezione Parametri
  lines.push('PARAMETRI SIMULAZIONE');
  lines.push(`Valore Immobile;${numIt(params.propertyValue)}`);
  lines.push(`Acconto;${numIt(params.downPayment)}`);
  lines.push(`Importo Finanziato;${numIt(params.propertyValue - params.downPayment)}`);
  lines.push(`Tasso Annuo;${numIt(params.annualRate)}%`);
  lines.push(`Numero Rate;${params.installments}`);
  lines.push(`Frequenza;${params.paymentFrequency}`);
  lines.push(`Metodo Ammortamento;${params.amortizationMethod === 'french' ? 'Francese' : 'Italiano'}`);
  lines.push(`Tasso Reinvestimento;${numIt(params.reinvestmentRate)}%`);
  lines.push(`Tasso Inflazione;${numIt(params.inflationRate)}%`);
  lines.push(`Rivalutazione Immobile;${numIt(params.annualPropertyAppreciation)}%`);
  lines.push(`Reddito Annuo;${numIt(params.annualIncome)}`);
  lines.push('');

  // Sezione Riepilogo
  lines.push('RIEPILOGO');
  lines.push(`Totale Pagato;${numIt(summary.totalPaid)}`);
  lines.push(`Totale Interessi;${numIt(summary.totalInterest)}`);
  lines.push(`Rata Periodica;${numIt(summary.monthlyPayment)}`);
  lines.push(`Valore Immobile Finale;${numIt(summary.propertyFinalValue)}`);
  lines.push(`Investimento Alternativo Finale;${numIt(summary.finalInvestmentValue)}`);
  lines.push(`Costo Opportunità;${numIt(summary.opportunityCost)}`);
  lines.push(`Totale Pagato (Reale);${numIt(summary.realTotalPaid)}`);
  lines.push('');

  // Piano di Ammortamento
  lines.push('PIANO DI AMMORTAMENTO');
  lines.push([periodLabel, 'Rata', 'Capitale', 'Interessi', 'Debito Residuo', 'Tot. Pagato', 'Tot. Interessi', 'Rata Reale', 'Debito Reale'].join(';'));
  for (const row of schedule) {
    lines.push([
      row.period, numIt(row.payment), numIt(row.principal), numIt(row.interest),
      numIt(row.remainingBalance), numIt(row.totalPaidSoFar), numIt(row.totalInterestSoFar),
      numIt(row.realPayment), numIt(row.realRemainingBalance)
    ].join(';'));
  }
  lines.push('');

  // Investimento Alternativo
  lines.push('INVESTIMENTO ALTERNATIVO');
  lines.push([periodLabel, 'Versamento', 'Tot. Versato', 'Val. Portafoglio', 'Rendimento', 'Val. Reale'].join(';'));
  for (const row of investment) {
    lines.push([
      row.period, numIt(row.contribution), numIt(row.totalContributed),
      numIt(row.portfolioValue), numIt(row.gains), numIt(row.realPortfolioValue)
    ].join(';'));
  }
  lines.push('');

  // Tassazione
  lines.push('TASSAZIONE E COSTI');
  lines.push(`Imposta di Registro;${numIt(taxes.registrationTax)}`);
  lines.push(`Imposta Catastale;${numIt(taxes.cadastralTax)}`);
  lines.push(`Imposta Ipotecaria;${numIt(taxes.mortgageTax)}`);
  lines.push(`Spese Notarili;${numIt(taxes.notaryFees)}`);
  lines.push(`Totale Costi Acquirente;${numIt(taxes.totalBuyerCosts)}`);
  lines.push(`IRPEF Venditore su Interessi;${numIt(taxes.irpefOnInterest)}`);

  const bom = '\uFEFF';
  const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, 'simulazione_riserva_proprieta.csv');
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
