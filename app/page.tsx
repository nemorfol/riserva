'use client';

import { useState, useMemo } from 'react';
import { InputParams, SimulationSummary } from '../lib/types';
import { computeAmortization, getPeriodsPerYear } from '../lib/amortization';
import { computeInvestment } from '../lib/investment';
import { computeTaxes } from '../lib/taxes';
import AmortizationTable from '../components/AmortizationTable';
import Charts from '../components/Charts';
import TaxSummary from '../components/TaxSummary';
import InvestmentComparison from '../components/InvestmentComparison';
import ExportButtons from '../components/ExportButtons';
import HelpGuide from '../components/HelpGuide';
import SimulationIO from '../components/SimulationIO';
import DashboardTop from '../components/DashboardTop';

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
  const [showReal, setShowReal] = useState(false);
  const [activeTab, setActiveTab] = useState<'ammortamento' | 'investimento' | 'grafici' | 'tasse'>('grafici');
  const [viewMode, setViewMode] = useState<'acquirente' | 'venditore'>('venditore');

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

    const periodicReturnSeller = params.reinvestmentRate / 100 / periodsPerYear;
    let sellerLumpSum = params.propertyValue;
    for (let i = 0; i < params.installments; i++) sellerLumpSum *= (1 + periodicReturnSeller);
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Simulatore Vendita a Rate
            </h1>
            <p className="text-xs text-gray-400">
              Confronto finanziario: Vendita Immediata vs Riserva di Proprietà
            </p>
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showReal}
                onChange={() => setShowReal(!showReal)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Mostra Potere d&apos;Acquisto (Reale)
            </label>
            <SimulationIO params={params} onImport={setParams} />
            <ExportButtons params={params} schedule={schedule} investment={investment} taxes={taxes} summary={summary} />
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Dashboard Top: 3 colonne */}
        <DashboardTop
          params={params}
          onChange={setParams}
          summary={summary}
          schedule={schedule}
          investment={investment}
          showReal={showReal}
        />

        {/* Tab Navigation */}
        {schedule.length > 0 && (
          <>
            <div className="flex flex-wrap gap-1 bg-white rounded-xl shadow-sm p-1 border border-gray-200">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 min-w-[110px] py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setViewMode('acquirente')}
                  className={`py-2 px-3 text-xs font-semibold transition-all ${
                    viewMode === 'acquirente' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Acquirente
                </button>
                <button
                  onClick={() => setViewMode('venditore')}
                  className={`py-2 px-3 text-xs font-semibold transition-all ${
                    viewMode === 'venditore' ? 'bg-orange-500 text-white' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Venditore
                </button>
              </div>
            </div>

            {activeTab === 'grafici' && <Charts schedule={schedule} investment={investment} params={params} />}
            {activeTab === 'ammortamento' && (
              <AmortizationTable schedule={schedule} frequency={params.paymentFrequency} showReal={showReal} viewMode={viewMode} taxes={taxes} params={params} />
            )}
            {activeTab === 'investimento' && (
              <InvestmentComparison investment={investment} schedule={schedule} frequency={params.paymentFrequency} params={params} viewMode={viewMode} />
            )}
            {activeTab === 'tasse' && <TaxSummary taxes={taxes} totalInterest={totalInterest} />}
          </>
        )}
      </main>

      <footer className="border-t border-gray-200 mt-8 py-6 text-center text-xs text-gray-400">
        <p>Simulatore a scopo informativo. Non costituisce consulenza finanziaria, fiscale o legale.</p>
      </footer>

      <HelpGuide />
    </div>
  );
}
