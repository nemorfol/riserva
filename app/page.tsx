'use client';

import { useState, useMemo } from 'react';
import { InputParams, SimulationSummary } from '../lib/types';
import { computeAmortization, getPeriodsPerYear } from '../lib/amortization';
import { computeInvestment } from '../lib/investment';
import { computeTaxes } from '../lib/taxes';
import InputForm from '../components/InputForm';
import ResultsSummary from '../components/ResultsSummary';
import AmortizationTable from '../components/AmortizationTable';
import Charts from '../components/Charts';
import TaxSummary from '../components/TaxSummary';
import InvestmentComparison from '../components/InvestmentComparison';
import ExportButtons from '../components/ExportButtons';
import HelpGuide from '../components/HelpGuide';
import SimulationIO from '../components/SimulationIO';

const DEFAULT_PARAMS: InputParams = {
  propertyValue: 200000,
  downPayment: 40000,
  annualRate: 4.5,
  installments: 240,
  paymentFrequency: 'monthly',
  amortizationMethod: 'french',
  reinvestmentRate: 6.0,
  inflationRate: 2.0,
  propertyType: 'prima_casa',
  annualIncome: 35000,
  annualPropertyAppreciation: 1.5,
};

export default function Home() {
  const [params, setParams] = useState<InputParams>(DEFAULT_PARAMS);
  const [showReal, setShowReal] = useState(true);
  const [activeTab, setActiveTab] = useState<'ammortamento' | 'investimento' | 'grafici' | 'tasse'>('grafici');
  const [viewMode, setViewMode] = useState<'acquirente' | 'venditore'>('acquirente');

  const schedule = useMemo(() => computeAmortization(params), [params]);
  const investment = useMemo(() => computeInvestment(params, schedule), [params, schedule]);

  const totalInterest = schedule.length > 0 ? schedule[schedule.length - 1].totalInterestSoFar : 0;
  const taxes = useMemo(() => computeTaxes(params, totalInterest), [params, totalInterest]);

  const summary: SimulationSummary = useMemo(() => {
    if (schedule.length === 0) {
      return {
        totalPaid: 0, totalInterest: 0, totalPrincipal: 0, effectiveRate: 0,
        monthlyPayment: 0, finalInvestmentValue: 0, investmentGain: 0,
        opportunityCost: 0, propertyFinalValue: 0, realTotalPaid: 0,
        realTotalInterest: 0, netAdvantageProperty: 0,
        sellerLumpSum: 0, sellerRiservaReinvested: 0,
      };
    }

    const last = schedule[schedule.length - 1];
    const totalPaid = last.totalPaidSoFar + params.downPayment;
    const totalPrincipal = params.propertyValue - params.downPayment;

    const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
    const totalYears = params.installments / periodsPerYear;
    const propertyFinalValue = params.propertyValue * Math.pow(1 + params.annualPropertyAppreciation / 100, totalYears);

    const finalInvestmentValue = investment.length > 0 ? investment[investment.length - 1].portfolioValue : 0;
    const investmentGain = investment.length > 0 ? investment[investment.length - 1].gains : 0;

    const realTotalPaid = schedule.reduce((sum, row) => sum + row.realPayment, 0) + params.downPayment;
    const inflationPerPeriod = params.inflationRate / 100 / periodsPerYear;
    const realTotalInterest = schedule.reduce((sum, row, i) => {
      const deflator = Math.pow(1 + inflationPerPeriod, i + 1);
      return sum + row.interest / deflator;
    }, 0);

    const opportunityCost = finalInvestmentValue - propertyFinalValue;
    const netAdvantageProperty = propertyFinalValue - totalPaid - taxes.totalBuyerCosts;

    const effectiveRate = totalPrincipal > 0 ? (last.totalInterestSoFar / totalPrincipal * 100) : 0;

    // Venditore: vendita immediata + lump-sum investito
    const periodicReturnSeller = params.reinvestmentRate / 100 / periodsPerYear;
    let sellerLumpSum = params.propertyValue;
    for (let i = 0; i < params.installments; i++) {
      sellerLumpSum *= (1 + periodicReturnSeller);
    }

    // Venditore: riserva reinvestita (PAC con rate incassate)
    let sellerRiservaReinvested = params.downPayment * (1 + periodicReturnSeller);
    for (let i = 0; i < schedule.length; i++) {
      sellerRiservaReinvested = (sellerRiservaReinvested + schedule[i].payment) * (1 + periodicReturnSeller);
    }

    return {
      totalPaid: Math.round(totalPaid * 100) / 100,
      totalInterest: Math.round(last.totalInterestSoFar * 100) / 100,
      totalPrincipal: Math.round(totalPrincipal * 100) / 100,
      effectiveRate: Math.round(effectiveRate * 100) / 100,
      monthlyPayment: Math.round(schedule[0].payment * 100) / 100,
      finalInvestmentValue: Math.round(finalInvestmentValue * 100) / 100,
      investmentGain: Math.round(investmentGain * 100) / 100,
      opportunityCost: Math.round(opportunityCost * 100) / 100,
      propertyFinalValue: Math.round(propertyFinalValue * 100) / 100,
      realTotalPaid: Math.round(realTotalPaid * 100) / 100,
      realTotalInterest: Math.round(realTotalInterest * 100) / 100,
      netAdvantageProperty: Math.round(netAdvantageProperty * 100) / 100,
      sellerLumpSum: Math.round(sellerLumpSum * 100) / 100,
      sellerRiservaReinvested: Math.round(sellerRiservaReinvested * 100) / 100,
    };
  }, [schedule, investment, params, taxes]);

  const tabs = [
    { id: 'grafici' as const, label: 'Grafici' },
    { id: 'ammortamento' as const, label: 'Piano Ammortamento' },
    { id: 'investimento' as const, label: 'Investimento Alt.' },
    { id: 'tasse' as const, label: 'Tassazione' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 bg-pattern">
      {/* Header */}
      <header className="glass-header border-b border-gray-200/60 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold gradient-text tracking-tight">
              Simulatore Riserva di Proprietà
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Ammortamento &middot; Investimento alternativo &middot; IRPEF &middot; Valori reali
            </p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <SimulationIO params={params} onImport={setParams} />
            <ExportButtons
              params={params}
              schedule={schedule}
              investment={investment}
              taxes={taxes}
              summary={summary}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Form Input */}
        <div className="animate-fade-in-up">
          <InputForm params={params} onChange={setParams} />
        </div>

        {/* Summary Cards */}
        {schedule.length > 0 && (
          <div className="stagger-children">
            <ResultsSummary summary={summary} />
          </div>
        )}

        {/* Tab Navigation */}
        {schedule.length > 0 && (
          <>
            <div className="flex flex-wrap gap-1 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-gray-200/50 p-1.5 border border-gray-100">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 min-w-[120px] py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md tab-glow'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100/80'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              {/* View mode toggle */}
              <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-gray-50">
                <button
                  onClick={() => setViewMode('acquirente')}
                  className={`py-2 px-3 text-xs font-semibold transition-all duration-200 ${
                    viewMode === 'acquirente'
                      ? 'bg-blue-600 text-white shadow-inner'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Acquirente
                </button>
                <button
                  onClick={() => setViewMode('venditore')}
                  className={`py-2 px-3 text-xs font-semibold transition-all duration-200 ${
                    viewMode === 'venditore'
                      ? 'bg-orange-500 text-white shadow-inner'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Venditore
                </button>
              </div>

              <button
                onClick={() => setShowReal(!showReal)}
                className={`py-2.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  showReal
                    ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md'
                    : 'text-gray-500 hover:bg-gray-100 border border-gray-200'
                }`}
                title="Mostra/Nascondi valori reali (al netto dell'inflazione)"
              >
                Valori Reali
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'grafici' && (
              <Charts schedule={schedule} investment={investment} params={params} />
            )}

            {activeTab === 'ammortamento' && (
              <AmortizationTable
                schedule={schedule}
                frequency={params.paymentFrequency}
                showReal={showReal}
                viewMode={viewMode}
                taxes={taxes}
                params={params}
              />
            )}

            {activeTab === 'investimento' && (
              <InvestmentComparison
                investment={investment}
                schedule={schedule}
                frequency={params.paymentFrequency}
                params={params}
                viewMode={viewMode}
              />
            )}

            {activeTab === 'tasse' && (
              <TaxSummary taxes={taxes} totalInterest={totalInterest} />
            )}
          </>
        )}

        {/* Info box */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-xl p-8 text-sm text-slate-300 space-y-3">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          <h3 className="relative font-bold text-white text-lg">Cos&apos;è la Vendita con Riserva di Proprietà?</h3>
          <p>
            La <strong>vendita con riserva della proprietà</strong> (art. 1523-1526 c.c.) è un contratto in cui
            il venditore trasferisce il possesso del bene all&apos;acquirente, ma <strong>mantiene la proprietà
            fino al pagamento dell&apos;ultima rata</strong>. L&apos;acquirente diventa proprietario solo al
            saldo integrale del prezzo.
          </p>
          <p>
            <strong>Vantaggi per l&apos;acquirente:</strong> Possibilità di acquistare senza mutuo bancario,
            possesso immediato del bene, dilazione del pagamento.
          </p>
          <p>
            <strong>Vantaggi per il venditore:</strong> Garanzia della proprietà fino al saldo, interessi
            sul capitale dilazionato, possibilità di risolvere il contratto in caso di inadempimento.
          </p>
          <p>
            <strong>Aspetti fiscali:</strong> L&apos;imposta di registro si applica sull&apos;intero prezzo al
            momento della stipula. Gli interessi percepiti dal venditore sono soggetti a tassazione IRPEF.
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200/50 mt-16 py-8 text-center">
        <p className="text-xs text-gray-400">Simulatore a scopo informativo. Non costituisce consulenza finanziaria, fiscale o legale.</p>
        <p className="text-xs text-gray-300 mt-1">Consultare sempre un professionista per decisioni di investimento immobiliare.</p>
      </footer>

      {/* Help Guide */}
      <HelpGuide />
    </div>
  );
}
