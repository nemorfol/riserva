import { InputParams, AmortizationRow, InvestmentRow } from './types';
import { getPeriodsPerYear } from './amortization';

/**
 * Investimento alternativo basato sui flussi di cassa:
 *
 * Confronto equo: "Ho la stessa disponibilità economica dell'acquirente.
 * Invece di comprare l'immobile con riserva di proprietà, investo:
 *   - L'acconto subito (lump-sum iniziale)
 *   - Ogni periodo, l'importo della rata che avrei pagato al venditore
 *
 * Alla fine confronto il valore del portafoglio con il valore dell'immobile."
 *
 * Questo è il confronto corretto perché:
 * - L'acquirente NON ha 200k cash, ha solo i soldi per acconto + rate
 * - Il confronto a parità di flussi di cassa mostra il vero costo-opportunità
 * - Se il tasso di reinvestimento > tasso prestito: conviene investire
 * - Se rivalutazione immobile alta: conviene comprare
 */
export function computeInvestment(
  params: InputParams,
  schedule: AmortizationRow[]
): InvestmentRow[] {
  if (schedule.length === 0) return [];

  const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
  const periodicReturn = params.reinvestmentRate / 100 / periodsPerYear;
  const inflationPerPeriod = params.inflationRate / 100 / periodsPerYear;

  const rows: InvestmentRow[] = [];

  // Periodo 0: investo l'acconto
  let portfolioValue = params.downPayment * (1 + periodicReturn);
  let totalContributed = params.downPayment;

  for (let i = 0; i < schedule.length; i++) {
    // Verso lo stesso importo della rata del prestito
    const contribution = schedule[i].payment;
    totalContributed += contribution;

    // Il portafoglio cresce: (valore precedente + versamento) × (1 + rendimento)
    portfolioValue = (portfolioValue + contribution) * (1 + periodicReturn);

    const gains = portfolioValue - totalContributed;
    const deflator = Math.pow(1 + inflationPerPeriod, i + 1);

    rows.push({
      period: i + 1,
      contribution: Math.round(contribution * 100) / 100,
      portfolioValue: Math.round(portfolioValue * 100) / 100,
      totalContributed: Math.round(totalContributed * 100) / 100,
      gains: Math.round(gains * 100) / 100,
      realPortfolioValue: Math.round((portfolioValue / deflator) * 100) / 100,
    });
  }

  return rows;
}
