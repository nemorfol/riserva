'use client';

import { useState } from 'react';
import { InvestmentRow, AmortizationRow, InputParams } from '../lib/types';
import { formatEuro } from '../lib/formatting';
import { getPeriodicLabel, getPeriodsPerYear } from '../lib/amortization';

interface Props {
  investment: InvestmentRow[];
  schedule: AmortizationRow[];
  frequency: InputParams['paymentFrequency'];
  params: InputParams;
  viewMode: 'acquirente' | 'venditore';
}

export default function InvestmentComparison({ investment, schedule, frequency, params, viewMode }: Props) {
  const [expanded, setExpanded] = useState(false);
  const periodLabel = getPeriodicLabel(frequency);
  const periodsPerYear = getPeriodsPerYear(frequency);

  if (investment.length === 0 || schedule.length === 0) return null;

  const displayCount = expanded ? investment.length : Math.min(24, investment.length);
  const hasMore = investment.length > 24;

  const lastInv = investment[investment.length - 1];
  const lastAmm = schedule[schedule.length - 1];
  const totalYears = params.installments / periodsPerYear;
  const propertyFinalValue = params.propertyValue * Math.pow(1 + params.annualPropertyAppreciation / 100, totalYears);
  const totalPaidForProperty = lastAmm.totalPaidSoFar + params.downPayment;

  // Confronto a parità di flussi di cassa
  const portfolioWins = lastInv.portfolioValue > propertyFinalValue;
  const difference = Math.abs(lastInv.portfolioValue - propertyFinalValue);

  // Calcoli venditore: incassa rate, reinveste al tasso reinvestimento
  // Il venditore riceve l'acconto + rate. Se avesse venduto a prezzo pieno e investito:
  const sellerTotalReceived = totalPaidForProperty; // acconto + tutte le rate
  const sellerInterestReceived = lastAmm.totalInterestSoFar;
  // Se il venditore avesse venduto subito e investito il ricavato
  const periodicReturnSeller = params.reinvestmentRate / 100 / periodsPerYear;
  let sellerLumpSumPortfolio = params.propertyValue;
  for (let i = 0; i < params.installments; i++) {
    sellerLumpSumPortfolio *= (1 + periodicReturnSeller);
  }
  // Il venditore con riserva reinveste acconto subito, poi reinveste ogni rata
  let sellerRiservaPortfolio = params.downPayment * (1 + periodicReturnSeller);
  for (let i = 0; i < schedule.length; i++) {
    sellerRiservaPortfolio = (sellerRiservaPortfolio + schedule[i].payment) * (1 + periodicReturnSeller);
  }

  return (
    <div className="space-y-6">
      {/* VISTA ACQUIRENTE */}
      {viewMode === 'acquirente' && <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-blue-800 mb-1 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
          Punto di Vista dell&apos;Acquirente
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Conviene comprare l&apos;immobile a rate oppure investire gli stessi soldi al {params.reinvestmentRate}%?
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Opzione A: Compro */}
          <div className="rounded-xl border-2 border-blue-200 bg-blue-50/60 p-4">
            <h4 className="font-bold text-blue-700 text-sm mb-3">Opzione A: Compro con Riserva</h4>
            <dl className="space-y-1.5 text-sm">
              <Row label="Acconto" value={formatEuro(params.downPayment)} />
              <Row label="Totale rate" value={formatEuro(lastAmm.totalPaidSoFar)} />
              <Row label="Di cui interessi" value={formatEuro(lastAmm.totalInterestSoFar)} className="text-orange-600" />
              <RowBold label="Esborso totale" value={formatEuro(totalPaidForProperty)} />
              <Row label={`Immobile a fine piano (+${params.annualPropertyAppreciation}%/a)`} value={formatEuro(propertyFinalValue)} className="text-blue-700" />
              <RowBold label="Bilancio netto" value={formatEuro(propertyFinalValue - totalPaidForProperty)} className={propertyFinalValue >= totalPaidForProperty ? 'text-green-600' : 'text-red-600'} />
            </dl>
          </div>

          {/* Opzione B: Investo */}
          <div className="rounded-xl border-2 border-purple-200 bg-purple-50/60 p-4">
            <h4 className="font-bold text-purple-700 text-sm mb-3">Opzione B: Investo al {params.reinvestmentRate}%</h4>
            <dl className="space-y-1.5 text-sm">
              <Row label="Invest. iniziale (= acconto)" value={formatEuro(params.downPayment)} />
              <Row label="Versamenti periodici (= rate)" value={formatEuro(lastInv.totalContributed - params.downPayment)} />
              <Row label="Rendimento composto" value={formatEuro(lastInv.gains)} className="text-purple-600" />
              <RowBold label="Totale versato" value={formatEuro(lastInv.totalContributed)} />
              <Row label="Valore portafoglio finale" value={formatEuro(lastInv.portfolioValue)} className="text-purple-700" />
              <RowBold label="Bilancio netto" value={formatEuro(lastInv.gains)} className={lastInv.gains >= 0 ? 'text-green-600' : 'text-red-600'} />
            </dl>
          </div>
        </div>

        {/* Verdetto acquirente */}
        <div className={`mt-4 p-3 rounded-lg border-2 text-center ${
          portfolioWins ? 'bg-purple-100 border-purple-300' : 'bg-blue-100 border-blue-300'
        }`}>
          <p className="font-bold">
            {portfolioWins
              ? `Per l'acquirente: investire conviene di ${formatEuro(difference)}`
              : `Per l'acquirente: comprare conviene di ${formatEuro(difference)}`
            }
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Portafoglio {formatEuro(lastInv.portfolioValue)} vs Immobile {formatEuro(propertyFinalValue)} (a parità di esborso)
          </p>
        </div>
      </div>}

      {/* VISTA VENDITORE */}
      {viewMode === 'venditore' && <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-orange-700 mb-1 flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          Punto di Vista del Venditore
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          Conviene vendere con riserva (incassando rate + interessi) oppure vendere subito e investire il ricavato?
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Opzione A: Vendo con riserva */}
          <div className="rounded-xl border-2 border-orange-200 bg-orange-50/60 p-4">
            <h4 className="font-bold text-orange-700 text-sm mb-3">Opzione A: Vendo con Riserva</h4>
            <dl className="space-y-1.5 text-sm">
              <Row label="Acconto incassato subito" value={formatEuro(params.downPayment)} />
              <Row label="Rate incassate nel tempo" value={formatEuro(lastAmm.totalPaidSoFar)} />
              <Row label="Di cui interessi guadagnati" value={formatEuro(sellerInterestReceived)} className="text-green-600" />
              <RowBold label="Totale lordo incassato" value={formatEuro(sellerTotalReceived)} />
              <Row label={`Reinvestendo incassi al ${params.reinvestmentRate}%`} value={formatEuro(Math.round(sellerRiservaPortfolio))} className="text-orange-700" />
              <RowBold label="Patrimonio finale" value={formatEuro(Math.round(sellerRiservaPortfolio))} className="text-orange-800" />
            </dl>
          </div>

          {/* Opzione B: Vendo subito e investo */}
          <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
            <h4 className="font-bold text-emerald-700 text-sm mb-3">Opzione B: Vendo Subito e Investo</h4>
            <dl className="space-y-1.5 text-sm">
              <Row label="Ricavato dalla vendita" value={formatEuro(params.propertyValue)} />
              <Row label="Investito subito (lump-sum)" value={formatEuro(params.propertyValue)} />
              <Row label={`Al tasso del ${params.reinvestmentRate}% per ${totalYears} anni`} value="" />
              <RowBold label="Valore iniziale" value={formatEuro(params.propertyValue)} />
              <Row label="Rendimento composto" value={formatEuro(Math.round(sellerLumpSumPortfolio - params.propertyValue))} className="text-emerald-600" />
              <RowBold label="Patrimonio finale" value={formatEuro(Math.round(sellerLumpSumPortfolio))} className="text-emerald-800" />
            </dl>
          </div>
        </div>

        {/* Verdetto venditore */}
        <div className={`mt-4 p-3 rounded-lg border-2 text-center ${
          sellerRiservaPortfolio > sellerLumpSumPortfolio ? 'bg-orange-100 border-orange-300' : 'bg-emerald-100 border-emerald-300'
        }`}>
          <p className="font-bold">
            {sellerRiservaPortfolio > sellerLumpSumPortfolio
              ? `Per il venditore: la riserva rende ${formatEuro(Math.round(sellerRiservaPortfolio - sellerLumpSumPortfolio))} in più`
              : `Per il venditore: vendere subito e investire rende ${formatEuro(Math.round(sellerLumpSumPortfolio - sellerRiservaPortfolio))} in più`
            }
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Riserva: {formatEuro(Math.round(sellerRiservaPortfolio))} vs Vendita+Investimento: {formatEuro(Math.round(sellerLumpSumPortfolio))}
          </p>
        </div>
      </div>}

      {/* Tabella dettagliata */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-800">Dettaglio Periodo per Periodo</h3>
          <span className="text-sm text-gray-500">{investment.length} periodi</span>
        </div>

        <div className="overflow-x-auto">
          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-sm fancy-table">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-3 py-3 text-left font-semibold text-gray-600">{periodLabel}</th>
                  <th className="px-3 py-3 text-right font-semibold text-gray-600">Versamento</th>
                  <th className="px-3 py-3 text-right font-semibold text-gray-500">Tot. Versato</th>
                  <th className="px-3 py-3 text-right font-semibold text-purple-700">Portafoglio</th>
                  <th className="px-3 py-3 text-right font-semibold text-green-600">Rendimento</th>
                  <th className="px-3 py-3 text-right font-semibold text-green-600">Rend. %</th>
                  <th className="px-3 py-3 text-right font-semibold text-blue-600">Val. Immobile</th>
                  <th className="px-3 py-3 text-right font-semibold text-amber-600">Diff.</th>
                  <th className="px-3 py-3 text-right font-semibold text-teal-600">Portaf. Reale</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: displayCount }, (_, i) => {
                  const inv = investment[i];
                  const propertyValueAtPeriod = params.propertyValue * Math.pow(
                    1 + params.annualPropertyAppreciation / 100 / periodsPerYear,
                    inv.period
                  );
                  const diff = inv.portfolioValue - propertyValueAtPeriod;
                  const rendPct = inv.totalContributed > 0
                    ? ((inv.portfolioValue / inv.totalContributed - 1) * 100)
                    : 0;

                  return (
                    <tr key={inv.period} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                      <td className="px-3 py-2 text-gray-700 font-medium">{inv.period}</td>
                      <td className="px-3 py-2 text-right text-gray-800">{formatEuro(inv.contribution)}</td>
                      <td className="px-3 py-2 text-right text-gray-500">{formatEuro(inv.totalContributed)}</td>
                      <td className="px-3 py-2 text-right text-purple-700 font-medium">{formatEuro(inv.portfolioValue)}</td>
                      <td className={`px-3 py-2 text-right ${inv.gains >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatEuro(inv.gains)}
                      </td>
                      <td className={`px-3 py-2 text-right ${rendPct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {rendPct.toFixed(2)}%
                      </td>
                      <td className="px-3 py-2 text-right text-blue-600">{formatEuro(Math.round(propertyValueAtPeriod))}</td>
                      <td className={`px-3 py-2 text-right font-medium ${diff >= 0 ? 'text-purple-600' : 'text-blue-600'}`}>
                        {diff >= 0 ? '+' : ''}{formatEuro(Math.round(diff))}
                      </td>
                      <td className="px-3 py-2 text-right text-teal-600">{formatEuro(inv.realPortfolioValue)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-100 font-semibold">
                <tr>
                  <td className="px-3 py-3 text-gray-700">Finale</td>
                  <td className="px-3 py-3 text-right text-gray-800">-</td>
                  <td className="px-3 py-3 text-right text-gray-500">{formatEuro(lastInv.totalContributed)}</td>
                  <td className="px-3 py-3 text-right text-purple-700">{formatEuro(lastInv.portfolioValue)}</td>
                  <td className={`px-3 py-3 text-right ${lastInv.gains >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatEuro(lastInv.gains)}
                  </td>
                  <td className="px-3 py-3 text-right">
                    {lastInv.totalContributed > 0 ? ((lastInv.portfolioValue / lastInv.totalContributed - 1) * 100).toFixed(2) : '0.00'}%
                  </td>
                  <td className="px-3 py-3 text-right text-blue-600">{formatEuro(Math.round(propertyFinalValue))}</td>
                  <td className={`px-3 py-3 text-right ${portfolioWins ? 'text-purple-600' : 'text-blue-600'}`}>
                    {portfolioWins ? '+' : ''}{formatEuro(Math.round(lastInv.portfolioValue - propertyFinalValue))}
                  </td>
                  <td className="px-3 py-3 text-right text-teal-600">{formatEuro(lastInv.realPortfolioValue)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {hasMore && (
          <div className="p-4 text-center border-t border-gray-200 bg-gray-50">
            <button
              onClick={() => setExpanded(!expanded)}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
            >
              {expanded ? 'Comprimi (prime 24 righe)' : `Mostra tutti i ${investment.length} periodi`}
            </button>
          </div>
        )}
      </div>

      {/* Note */}
      <div className="bg-amber-50 rounded-lg p-4 border border-amber-200 text-xs text-amber-800">
        <strong>Nota:</strong> Il confronto è a parità di flussi di cassa: l&apos;investitore alternativo versa
        gli stessi importi (acconto + rate) che l&apos;acquirente paga al venditore. Non considera: tassazione
        sulle plusvalenze (26%), costi di gestione, volatilità. L&apos;immobile non considera: manutenzione,
        IMU/TASI, redditi da locazione.
      </div>
    </div>
  );
}

function Row({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-gray-600">{label}</dt>
      <dd className={`font-medium ${className || ''}`}>{value}</dd>
    </div>
  );
}

function RowBold({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex justify-between border-t border-gray-200/50 pt-1.5">
      <dt className="font-semibold text-gray-700">{label}</dt>
      <dd className={`font-bold ${className || 'text-gray-800'}`}>{value}</dd>
    </div>
  );
}
