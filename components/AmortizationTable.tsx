'use client';

import { useState, useMemo } from 'react';
import { AmortizationRow, InputParams, TaxBreakdown } from '../lib/types';
import { formatEuro } from '../lib/formatting';
import { getPeriodicLabel, getPeriodsPerYear } from '../lib/amortization';
import { computeIrpefMarginal } from '../lib/taxes';

interface Props {
  schedule: AmortizationRow[];
  frequency: InputParams['paymentFrequency'];
  showReal: boolean;
  viewMode: 'acquirente' | 'venditore';
  taxes: TaxBreakdown;
  params: InputParams;
}

interface EnrichedRow extends AmortizationRow {
  buyerCumulativeCost: number;
  sellerIncomeGross: number;
  sellerInterestIncome: number;
  sellerPrincipalReceived: number;
  sellerIrpefPeriod: number;
  sellerNetIncome: number;
  sellerCumulativeGross: number;
  sellerCumulativeNet: number;
  sellerCumulativeIrpef: number;
  sellerRealNetIncome: number;
}

// Riga aggregata annuale
interface AnnualRow {
  year: number;
  periodsInYear: number;
  totalPayment: number;
  totalPrincipal: number;
  totalInterest: number;
  remainingBalanceEnd: number;
  cumulativePaid: number;
  cumulativeInterest: number;
  avgRealPayment: number;
  realRemainingBalanceEnd: number;
  // Venditore
  sellerGrossTotal: number;
  sellerPrincipalTotal: number;
  sellerInterestTotal: number;
  sellerIrpefTotal: number;
  sellerNetTotal: number;
  sellerCumulativeGross: number;
  sellerCumulativeIrpef: number;
  sellerCumulativeNet: number;
  sellerAvgRealNet: number;
}

export default function AmortizationTable({ schedule, frequency, showReal, viewMode, params }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [granularity, setGranularity] = useState<'period' | 'annual'>('period');
  const periodLabel = getPeriodicLabel(frequency);
  const periodsPerYear = getPeriodsPerYear(frequency);

  // Reset expanded quando cambia la vista o il numero di rate
  const [prevKey, setPrevKey] = useState(`${viewMode}-${schedule.length}-${granularity}`);
  const currentKey = `${viewMode}-${schedule.length}-${granularity}`;
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    if (expanded) setExpanded(false);
  }

  // Calcola dati arricchiti con tasse per periodo
  const enrichedSchedule: EnrichedRow[] = useMemo(() => {
    const totalInterest = schedule.length > 0 ? schedule[schedule.length - 1].totalInterestSoFar : 0;
    const irpefResult = computeIrpefMarginal(params.annualIncome, totalInterest);
    const avgIrpefRate = totalInterest > 0 ? irpefResult.total / totalInterest : 0;

    let cumulativeGross = params.downPayment;
    let cumulativeNet = params.downPayment;
    let cumulativeIrpef = 0;
    let buyerCumulative = params.downPayment;

    const inflationPerPeriod = params.inflationRate / 100 / periodsPerYear;

    return schedule.map((row, i) => {
      const irpefPeriod = Math.round(row.interest * avgIrpefRate * 100) / 100;
      const netIncome = Math.round((row.payment - irpefPeriod) * 100) / 100;

      cumulativeGross += row.payment;
      cumulativeIrpef += irpefPeriod;
      cumulativeNet += netIncome;
      buyerCumulative += row.payment;

      const deflator = Math.pow(1 + inflationPerPeriod, i + 1);

      return {
        ...row,
        buyerCumulativeCost: Math.round(buyerCumulative * 100) / 100,
        sellerIncomeGross: row.payment,
        sellerInterestIncome: row.interest,
        sellerPrincipalReceived: row.principal,
        sellerIrpefPeriod: irpefPeriod,
        sellerNetIncome: netIncome,
        sellerCumulativeGross: Math.round(cumulativeGross * 100) / 100,
        sellerCumulativeNet: Math.round(cumulativeNet * 100) / 100,
        sellerCumulativeIrpef: Math.round(cumulativeIrpef * 100) / 100,
        sellerRealNetIncome: Math.round(netIncome / deflator * 100) / 100,
      };
    });
  }, [schedule, params, periodsPerYear]);

  // Aggregazione annuale
  const annualRows: AnnualRow[] = useMemo(() => {
    if (periodsPerYear <= 1) return []; // Non serve se già annuale

    const years: AnnualRow[] = [];
    const inflationPerPeriod = params.inflationRate / 100 / periodsPerYear;

    for (let startIdx = 0; startIdx < enrichedSchedule.length; startIdx += periodsPerYear) {
      const endIdx = Math.min(startIdx + periodsPerYear, enrichedSchedule.length);
      const chunk = enrichedSchedule.slice(startIdx, endIdx);
      const lastInChunk = chunk[chunk.length - 1];
      const yearNum = Math.floor(startIdx / periodsPerYear) + 1;

      const totalPayment = chunk.reduce((s, r) => s + r.payment, 0);
      const totalPrincipal = chunk.reduce((s, r) => s + r.principal, 0);
      const totalInterest = chunk.reduce((s, r) => s + r.interest, 0);
      const sellerIrpefTotal = chunk.reduce((s, r) => s + r.sellerIrpefPeriod, 0);
      const sellerNetTotal = chunk.reduce((s, r) => s + r.sellerNetIncome, 0);

      const avgRealPayment = chunk.reduce((s, r) => s + r.realPayment, 0);
      const sellerAvgRealNet = chunk.reduce((s, r) => s + r.sellerRealNetIncome, 0);

      const deflatorEnd = Math.pow(1 + inflationPerPeriod, endIdx);

      years.push({
        year: yearNum,
        periodsInYear: chunk.length,
        totalPayment: round2(totalPayment),
        totalPrincipal: round2(totalPrincipal),
        totalInterest: round2(totalInterest),
        remainingBalanceEnd: lastInChunk.remainingBalance,
        cumulativePaid: lastInChunk.totalPaidSoFar,
        cumulativeInterest: lastInChunk.totalInterestSoFar,
        avgRealPayment: round2(avgRealPayment),
        realRemainingBalanceEnd: round2(lastInChunk.remainingBalance / deflatorEnd),
        sellerGrossTotal: round2(totalPayment),
        sellerPrincipalTotal: round2(totalPrincipal),
        sellerInterestTotal: round2(totalInterest),
        sellerIrpefTotal: round2(sellerIrpefTotal),
        sellerNetTotal: round2(sellerNetTotal),
        sellerCumulativeGross: lastInChunk.sellerCumulativeGross,
        sellerCumulativeIrpef: lastInChunk.sellerCumulativeIrpef,
        sellerCumulativeNet: lastInChunk.sellerCumulativeNet,
        sellerAvgRealNet: round2(sellerAvgRealNet),
      });
    }

    return years;
  }, [enrichedSchedule, periodsPerYear, params.inflationRate]);

  const isVenditore = viewMode === 'venditore';
  const isAnnual = granularity === 'annual' && periodsPerYear > 1;

  // Righe da visualizzare
  const allPeriodRows = enrichedSchedule;
  const displayLimit = 24;

  const periodDisplayRows = expanded ? allPeriodRows : allPeriodRows.slice(0, displayLimit);
  const annualDisplayRows = expanded ? annualRows : annualRows.slice(0, displayLimit);

  const totalRowCount = isAnnual ? annualRows.length : allPeriodRows.length;
  const displayedCount = isAnnual ? annualDisplayRows.length : periodDisplayRows.length;
  const hasMore = totalRowCount > displayLimit;

  const lastEnriched = enrichedSchedule.length > 0 ? enrichedSchedule[enrichedSchedule.length - 1] : null;


  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-800">
            Piano di Ammortamento — {isVenditore ? 'Vista Venditore' : 'Vista Acquirente'}
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {isVenditore
              ? 'Incassi lordi, IRPEF sugli interessi, incasso netto per periodo'
              : 'Dettaglio rate, composizione capitale/interessi, debito residuo'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Granularity toggle */}
          {periodsPerYear > 1 && (
            <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs">
              <button
                onClick={() => setGranularity('period')}
                className={`px-3 py-1.5 font-medium transition-all ${
                  granularity === 'period'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {periodLabel}
              </button>
              <button
                onClick={() => setGranularity('annual')}
                className={`px-3 py-1.5 font-medium transition-all ${
                  granularity === 'annual'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                Annuale
              </button>
            </div>
          )}
          <span className="text-sm text-gray-500">
            {isAnnual ? `${annualRows.length} anni` : `${schedule.length} rate`}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0">
              {isAnnual ? (
                // HEADER ANNUALE
                isVenditore ? (
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold text-gray-600">Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Incasso Annuo</th>
                    <th className="px-3 py-3 text-right font-semibold text-green-700">Capitale Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-blue-600">Interessi Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-red-600">IRPEF Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-emerald-700">Netto Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Credito Res.</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-500">Cum. Lordo</th>
                    <th className="px-3 py-3 text-right font-semibold text-red-500">Cum. IRPEF</th>
                    <th className="px-3 py-3 text-right font-semibold text-emerald-600">Cum. Netto</th>
                    {showReal && <th className="px-3 py-3 text-right font-semibold text-teal-600">Netto Reale Anno</th>}
                  </tr>
                ) : (
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold text-gray-600">Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Pagato Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-green-700">Capitale Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-orange-600">Interessi Anno</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Debito Residuo</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-500">Tot. Pagato</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-500">Tot. Interessi</th>
                    {showReal && (
                      <>
                        <th className="px-3 py-3 text-right font-semibold text-teal-600">Pagato Reale Anno</th>
                        <th className="px-3 py-3 text-right font-semibold text-teal-600">Debito Reale</th>
                      </>
                    )}
                  </tr>
                )
              ) : (
                // HEADER PERIODICO
                isVenditore ? (
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold text-gray-600">{periodLabel}</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Incasso Lordo</th>
                    <th className="px-3 py-3 text-right font-semibold text-green-700">Capitale Ricevuto</th>
                    <th className="px-3 py-3 text-right font-semibold text-blue-600">Interessi Incassati</th>
                    <th className="px-3 py-3 text-right font-semibold text-red-600">IRPEF Periodo</th>
                    <th className="px-3 py-3 text-right font-semibold text-emerald-700">Incasso Netto</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Credito Residuo</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-500">Cum. Lordo</th>
                    <th className="px-3 py-3 text-right font-semibold text-red-500">Cum. IRPEF</th>
                    <th className="px-3 py-3 text-right font-semibold text-emerald-600">Cum. Netto</th>
                    {showReal && <th className="px-3 py-3 text-right font-semibold text-teal-600">Netto Reale</th>}
                  </tr>
                ) : (
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold text-gray-600">{periodLabel}</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Rata</th>
                    <th className="px-3 py-3 text-right font-semibold text-green-700">Capitale</th>
                    <th className="px-3 py-3 text-right font-semibold text-orange-600">Interessi</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-600">Debito Residuo</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-500">Tot. Pagato</th>
                    <th className="px-3 py-3 text-right font-semibold text-gray-500">Tot. Interessi</th>
                    {showReal && (
                      <>
                        <th className="px-3 py-3 text-right font-semibold text-teal-600">Rata Reale</th>
                        <th className="px-3 py-3 text-right font-semibold text-teal-600">Debito Reale</th>
                      </>
                    )}
                  </tr>
                )
              )}
            </thead>

            <tbody>
              {isAnnual ? (
                // RIGHE ANNUALI
                annualDisplayRows.map((row, i) => (
                  <tr key={row.year} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    {isVenditore ? (
                      <>
                        <td className="px-3 py-2 text-gray-700 font-medium">{row.year}</td>
                        <td className="px-3 py-2 text-right text-gray-800">{formatEuro(row.sellerGrossTotal)}</td>
                        <td className="px-3 py-2 text-right text-green-700">{formatEuro(row.sellerPrincipalTotal)}</td>
                        <td className="px-3 py-2 text-right text-blue-600">{formatEuro(row.sellerInterestTotal)}</td>
                        <td className="px-3 py-2 text-right text-red-600">-{formatEuro(row.sellerIrpefTotal)}</td>
                        <td className="px-3 py-2 text-right text-emerald-700 font-medium">{formatEuro(row.sellerNetTotal)}</td>
                        <td className="px-3 py-2 text-right text-gray-600">{formatEuro(row.remainingBalanceEnd)}</td>
                        <td className="px-3 py-2 text-right text-gray-500">{formatEuro(row.sellerCumulativeGross)}</td>
                        <td className="px-3 py-2 text-right text-red-500">-{formatEuro(row.sellerCumulativeIrpef)}</td>
                        <td className="px-3 py-2 text-right text-emerald-600">{formatEuro(row.sellerCumulativeNet)}</td>
                        {showReal && <td className="px-3 py-2 text-right text-teal-600">{formatEuro(row.sellerAvgRealNet)}</td>}
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-2 text-gray-700 font-medium">{row.year}</td>
                        <td className="px-3 py-2 text-right text-gray-800">{formatEuro(row.totalPayment)}</td>
                        <td className="px-3 py-2 text-right text-green-700">{formatEuro(row.totalPrincipal)}</td>
                        <td className="px-3 py-2 text-right text-orange-600">{formatEuro(row.totalInterest)}</td>
                        <td className="px-3 py-2 text-right text-gray-700">{formatEuro(row.remainingBalanceEnd)}</td>
                        <td className="px-3 py-2 text-right text-gray-500">{formatEuro(row.cumulativePaid)}</td>
                        <td className="px-3 py-2 text-right text-gray-500">{formatEuro(row.cumulativeInterest)}</td>
                        {showReal && (
                          <>
                            <td className="px-3 py-2 text-right text-teal-600">{formatEuro(row.avgRealPayment)}</td>
                            <td className="px-3 py-2 text-right text-teal-600">{formatEuro(row.realRemainingBalanceEnd)}</td>
                          </>
                        )}
                      </>
                    )}
                  </tr>
                ))
              ) : (
                // RIGHE PERIODICHE
                periodDisplayRows.map((row, i) => (
                  <tr key={row.period} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                    {isVenditore ? (
                      <>
                        <td className="px-3 py-2 text-gray-700 font-medium">{row.period}</td>
                        <td className="px-3 py-2 text-right text-gray-800">{formatEuro(row.sellerIncomeGross)}</td>
                        <td className="px-3 py-2 text-right text-green-700">{formatEuro(row.sellerPrincipalReceived)}</td>
                        <td className="px-3 py-2 text-right text-blue-600">{formatEuro(row.sellerInterestIncome)}</td>
                        <td className="px-3 py-2 text-right text-red-600">-{formatEuro(row.sellerIrpefPeriod)}</td>
                        <td className="px-3 py-2 text-right text-emerald-700 font-medium">{formatEuro(row.sellerNetIncome)}</td>
                        <td className="px-3 py-2 text-right text-gray-600">{formatEuro(row.remainingBalance)}</td>
                        <td className="px-3 py-2 text-right text-gray-500">{formatEuro(row.sellerCumulativeGross)}</td>
                        <td className="px-3 py-2 text-right text-red-500">-{formatEuro(row.sellerCumulativeIrpef)}</td>
                        <td className="px-3 py-2 text-right text-emerald-600">{formatEuro(row.sellerCumulativeNet)}</td>
                        {showReal && <td className="px-3 py-2 text-right text-teal-600">{formatEuro(row.sellerRealNetIncome)}</td>}
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-2 text-gray-700 font-medium">{row.period}</td>
                        <td className="px-3 py-2 text-right text-gray-800">{formatEuro(row.payment)}</td>
                        <td className="px-3 py-2 text-right text-green-700">{formatEuro(row.principal)}</td>
                        <td className="px-3 py-2 text-right text-orange-600">{formatEuro(row.interest)}</td>
                        <td className="px-3 py-2 text-right text-gray-700">{formatEuro(row.remainingBalance)}</td>
                        <td className="px-3 py-2 text-right text-gray-500">{formatEuro(row.totalPaidSoFar)}</td>
                        <td className="px-3 py-2 text-right text-gray-500">{formatEuro(row.totalInterestSoFar)}</td>
                        {showReal && (
                          <>
                            <td className="px-3 py-2 text-right text-teal-600">{formatEuro(row.realPayment)}</td>
                            <td className="px-3 py-2 text-right text-teal-600">{formatEuro(row.realRemainingBalance)}</td>
                          </>
                        )}
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>

            {/* FOOTER TOTALI */}
            {lastEnriched && (
              <tfoot className="bg-gray-100 font-semibold">
                {isVenditore ? (
                  <tr>
                    <td className="px-3 py-3 text-gray-700">Totale</td>
                    <td className="px-3 py-3 text-right text-gray-800">{formatEuro(lastEnriched.sellerCumulativeGross)}</td>
                    <td className="px-3 py-3 text-right text-green-700">{formatEuro(lastEnriched.totalPrincipalSoFar)}</td>
                    <td className="px-3 py-3 text-right text-blue-600">{formatEuro(lastEnriched.totalInterestSoFar)}</td>
                    <td className="px-3 py-3 text-right text-red-600">-{formatEuro(lastEnriched.sellerCumulativeIrpef)}</td>
                    <td className="px-3 py-3 text-right text-emerald-700">{formatEuro(lastEnriched.sellerCumulativeNet)}</td>
                    <td className="px-3 py-3 text-right text-gray-600">-</td>
                    <td className="px-3 py-3 text-right text-gray-500">-</td>
                    <td className="px-3 py-3 text-right text-red-500">-</td>
                    <td className="px-3 py-3 text-right text-emerald-600">-</td>
                    {showReal && <td className="px-3 py-3 text-right text-teal-600">-</td>}
                  </tr>
                ) : (
                  <tr>
                    <td className="px-3 py-3 text-gray-700">Totale</td>
                    <td className="px-3 py-3 text-right text-gray-800">{formatEuro(lastEnriched.totalPaidSoFar)}</td>
                    <td className="px-3 py-3 text-right text-green-700">{formatEuro(lastEnriched.totalPrincipalSoFar)}</td>
                    <td className="px-3 py-3 text-right text-orange-600">{formatEuro(lastEnriched.totalInterestSoFar)}</td>
                    <td className="px-3 py-3 text-right text-gray-700">-</td>
                    <td className="px-3 py-3 text-right text-gray-500">-</td>
                    <td className="px-3 py-3 text-right text-gray-500">-</td>
                    {showReal && (
                      <>
                        <td className="px-3 py-3 text-right text-teal-600">-</td>
                        <td className="px-3 py-3 text-right text-teal-600">-</td>
                      </>
                    )}
                  </tr>
                )}
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* Pulsante espandi/comprimi */}
      {hasMore && (
        <div className="p-4 text-center border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
          >
            {expanded ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
                Comprimi (prime 24 righe)
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                Mostra tutto ({displayedCount} di {totalRowCount} {isAnnual ? 'anni' : 'rate'})
              </>
            )}
          </button>
        </div>
      )}

      {/* Riepilogo venditore */}
      {isVenditore && lastEnriched && (
        <div className="p-4 bg-orange-50 border-t border-orange-200 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-xs text-gray-500">Acconto Ricevuto</div>
            <div className="font-bold text-gray-800">{formatEuro(params.downPayment)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Totale Incassato Lordo</div>
            <div className="font-bold text-gray-800">{formatEuro(lastEnriched.sellerCumulativeGross)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Totale IRPEF Pagata</div>
            <div className="font-bold text-red-600">-{formatEuro(lastEnriched.sellerCumulativeIrpef)}</div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Totale Incassato Netto</div>
            <div className="font-bold text-emerald-700">{formatEuro(lastEnriched.sellerCumulativeNet)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
