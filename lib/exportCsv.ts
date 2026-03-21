import { AmortizationRow, InvestmentRow, TaxBreakdown, SimulationSummary, InputParams } from './types';
import { getPeriodicLabel, getPeriodsPerYear } from './amortization';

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
  const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
  const totalYears = params.installments / periodsPerYear;
  const lines: string[] = [];

  // Sezione Parametri
  lines.push('PARAMETRI SIMULAZIONE');
  lines.push(`Valore Immobile;${numIt(params.propertyValue)}`);
  lines.push(`Acconto;${numIt(params.downPayment)}`);
  lines.push(`Importo Finanziato;${numIt(params.propertyValue - params.downPayment)}`);
  lines.push(`Tasso Annuo;${numIt(params.annualRate)}%`);
  lines.push(`Numero Rate;${params.installments}`);
  lines.push(`Durata;${totalYears} anni`);
  lines.push(`Frequenza;${params.paymentFrequency}`);
  lines.push(`Metodo Ammortamento;${params.amortizationMethod === 'french' ? 'Francese' : 'Italiano'}`);
  lines.push(`Tasso Reinvestimento;${numIt(params.reinvestmentRate)}%`);
  lines.push(`Tasso Inflazione;${numIt(params.inflationRate)}%`);
  lines.push(`Rivalutazione Immobile;${numIt(params.annualPropertyAppreciation)}%`);
  lines.push(`Reddito Annuo;${numIt(params.annualIncome)}`);
  lines.push('');

  // Sezione Riepilogo Riserva (Venditore)
  lines.push('RIEPILOGO - INCASSO RISERVA (VENDITORE)');
  lines.push(`Rata Periodica;${numIt(summary.monthlyPayment)}`);
  lines.push(`Totale Incassato;${numIt(summary.totalPaid)}`);
  lines.push(`Totale Interessi;${numIt(summary.totalInterest)}`);
  lines.push(`Tasso Effettivo;${numIt(summary.effectiveRate)}%`);
  lines.push(`Capitale Finale (Riserva reinvestita);${numIt(summary.sellerRiservaReinvested)}`);
  lines.push('');

  // Sezione Vendita Immediata
  lines.push('RIEPILOGO - VENDITA IMMEDIATA (ALTERNATIVA)');
  lines.push(`Incasso Immediato;${numIt(params.propertyValue)}`);
  lines.push(`Capitale Finale (Lump-sum al ${numIt(params.reinvestmentRate)}%);${numIt(summary.sellerLumpSum)}`);
  lines.push(`Rendimento Vendita Immediata;${numIt(summary.sellerLumpSum - params.propertyValue)}`);
  lines.push('');

  // Confronto Venditore
  const vantaggio = summary.sellerRiservaReinvested - summary.sellerLumpSum;
  lines.push('CONFRONTO VENDITORE');
  lines.push(`Capitale Riserva;${numIt(summary.sellerRiservaReinvested)}`);
  lines.push(`Capitale Vendita Immediata;${numIt(summary.sellerLumpSum)}`);
  lines.push(`Vantaggio Riserva;${numIt(vantaggio)}`);
  lines.push(`Conviene;${vantaggio > 0 ? 'Riserva' : 'Vendita Immediata'}`);
  lines.push('');

  // Riepilogo Acquirente
  lines.push('RIEPILOGO - ACQUIRENTE');
  lines.push(`Totale Pagato;${numIt(summary.totalPaid)}`);
  lines.push(`Valore Immobile Finale;${numIt(summary.propertyFinalValue)}`);
  lines.push(`Investimento Alt. (PAC);${numIt(summary.finalInvestmentValue)}`);
  lines.push(`Rendimento PAC;${numIt(summary.investmentGain)}`);
  lines.push(`Costo Opportunita;${numIt(summary.opportunityCost)}`);
  lines.push(`Vantaggio Netto Immobile;${numIt(summary.netAdvantageProperty)}`);
  lines.push(`Totale Pagato (Reale);${numIt(summary.realTotalPaid)}`);
  lines.push(`Interessi Reali;${numIt(summary.realTotalInterest)}`);
  lines.push('');

  // Flussi Annuali
  lines.push('DETTAGLIO FLUSSI ANNUALI');
  lines.push('Anno;Debito Residuo;Interessi Anno;Incasso Netto;Cap. Vendita Immediata;Cap. Riserva');
  const rInv = params.reinvestmentRate / 100 / periodsPerYear;
  let riservaCapital = params.downPayment;
  let immediataCapital = params.propertyValue;
  for (let year = 1; year <= totalYears; year++) {
    const startIdx = (year - 1) * periodsPerYear;
    const endIdx = Math.min(year * periodsPerYear, schedule.length);
    let interessiAnno = 0;
    let incassoAnno = 0;
    for (let i = startIdx; i < endIdx; i++) {
      interessiAnno += schedule[i].interest;
      incassoAnno += schedule[i].payment;
      riservaCapital = (riservaCapital + schedule[i].payment) * (1 + rInv);
      immediataCapital *= (1 + rInv);
    }
    const debitoRes = endIdx > 0 && endIdx <= schedule.length ? schedule[endIdx - 1].remainingBalance : 0;
    lines.push([
      year, numIt(debitoRes), numIt(interessiAnno), numIt(incassoAnno),
      numIt(immediataCapital), numIt(riservaCapital)
    ].join(';'));
  }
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

  // Investimento Alternativo Acquirente
  lines.push('INVESTIMENTO ALTERNATIVO (PAC ACQUIRENTE)');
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
