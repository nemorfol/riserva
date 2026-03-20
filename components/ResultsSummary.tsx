'use client';

import { SimulationSummary } from '../lib/types';
import { formatEuro, formatPercent } from '../lib/formatting';

interface Props {
  summary: SimulationSummary;
}

interface CardConfig {
  label: string;
  value: string;
  subtext?: string;
  gradient: string;
  iconColor: string;
  icon: string;
}

function Card({ label, value, subtext, gradient, iconColor, icon }: CardConfig) {
  return (
    <div className={`relative overflow-hidden bg-white rounded-2xl shadow-md shadow-gray-200/50 p-5 border border-gray-100 card-hover group`}>
      {/* Gradient accent line */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${gradient}`} />
      {/* Icon bg */}
      <div className={`absolute -right-3 -top-3 w-16 h-16 ${iconColor} opacity-[0.07] rounded-full transition-transform duration-300 group-hover:scale-125`} />
      <div className="relative">
        <div className="flex items-start justify-between">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
          <svg className={`w-4 h-4 ${iconColor.replace('bg-', 'text-')} opacity-40`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
          </svg>
        </div>
        <p className="text-xl font-extrabold text-gray-800 mt-2 tracking-tight">{value}</p>
        {subtext && <p className="text-[11px] text-gray-400 mt-1.5 leading-relaxed">{subtext}</p>}
      </div>
    </div>
  );
}

export default function ResultsSummary({ summary }: Props) {
  const cards: CardConfig[] = [
    {
      label: 'Totale Pagato',
      value: formatEuro(summary.totalPaid),
      subtext: `Di cui interessi: ${formatEuro(summary.totalInterest)}`,
      gradient: 'bg-gradient-to-r from-blue-500 to-blue-600',
      iconColor: 'bg-blue-500',
      icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
    },
    {
      label: 'Rata Periodica',
      value: formatEuro(summary.monthlyPayment),
      subtext: `Tasso effettivo: ${formatPercent(summary.effectiveRate)}`,
      gradient: 'bg-gradient-to-r from-green-500 to-emerald-500',
      iconColor: 'bg-green-500',
      icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    },
    {
      label: 'Immobile a Fine Piano',
      value: formatEuro(summary.propertyFinalValue),
      subtext: `Rivalutazione: ${formatEuro(summary.propertyFinalValue - summary.totalPrincipal - summary.totalPaid + summary.totalPrincipal)}`,
      gradient: 'bg-gradient-to-r from-emerald-500 to-green-500',
      iconColor: 'bg-emerald-500',
      icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
    },
    {
      label: 'Totale Interessi',
      value: formatEuro(summary.totalInterest),
      subtext: `${formatPercent(summary.totalInterest / summary.totalPrincipal * 100)} del capitale finanziato`,
      gradient: 'bg-gradient-to-r from-orange-500 to-amber-500',
      iconColor: 'bg-orange-500',
      icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    },
    {
      label: 'Acquirente: PAC Alternativo',
      value: formatEuro(summary.finalInvestmentValue),
      subtext: `Rendimento: ${formatEuro(summary.investmentGain)} (stessi flussi)`,
      gradient: 'bg-gradient-to-r from-purple-500 to-violet-500',
      iconColor: 'bg-purple-500',
      icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
    },
    {
      label: 'Venditore: Riserva Reinvestita',
      value: formatEuro(summary.sellerRiservaReinvested),
      subtext: `vs vendita immediata: ${formatEuro(summary.sellerLumpSum)}`,
      gradient: summary.sellerRiservaReinvested >= summary.sellerLumpSum
        ? 'bg-gradient-to-r from-orange-500 to-amber-500'
        : 'bg-gradient-to-r from-red-500 to-rose-500',
      iconColor: summary.sellerRiservaReinvested >= summary.sellerLumpSum ? 'bg-orange-500' : 'bg-red-500',
      icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
    },
    {
      label: 'Totale Pagato (Reale)',
      value: formatEuro(summary.realTotalPaid),
      subtext: 'Al netto dell\'inflazione',
      gradient: 'bg-gradient-to-r from-teal-500 to-cyan-500',
      iconColor: 'bg-teal-500',
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
    },
    {
      label: 'Costo Opportunità Acquirente',
      value: formatEuro(summary.opportunityCost),
      subtext: 'PAC alternativo vs immobile',
      gradient: summary.opportunityCost <= 0 ? 'bg-gradient-to-r from-emerald-500 to-green-500' : 'bg-gradient-to-r from-red-500 to-rose-500',
      iconColor: summary.opportunityCost <= 0 ? 'bg-emerald-500' : 'bg-red-500',
      icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
    },
    {
      label: 'Interessi Reali',
      value: formatEuro(summary.realTotalInterest),
      subtext: 'Potere d\'acquisto effettivo',
      gradient: 'bg-gradient-to-r from-amber-500 to-yellow-500',
      iconColor: 'bg-amber-500',
      icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <Card key={i} {...card} />
      ))}
    </div>
  );
}
