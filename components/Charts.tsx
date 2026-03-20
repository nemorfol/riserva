'use client';

import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ComposedChart
} from 'recharts';
import { AmortizationRow, InvestmentRow, InputParams } from '../lib/types';
import { getPeriodicLabel, getPeriodsPerYear } from '../lib/amortization';

interface Props {
  schedule: AmortizationRow[];
  investment: InvestmentRow[];
  params: InputParams;
}

function euroTick(value: number) {
  if (value >= 1000000) return `€${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `€${(value / 1000).toFixed(0)}k`;
  return `€${value}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const euroTooltip = (value: any) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(Number(value) || 0);

export default function Charts({ schedule, investment, params }: Props) {
  if (schedule.length === 0) return null;

  const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
  const periodLabel = getPeriodicLabel(params.paymentFrequency);

  // Dati per grafico ammortamento
  const amortData = schedule.map((row) => ({
    periodo: row.period,
    Capitale: row.principal,
    Interessi: row.interest,
    Rata: row.payment,
    'Debito Residuo': row.remainingBalance,
  }));

  // Dati per confronto investimento (stessi flussi di cassa)
  const comparisonData = schedule.map((row, i) => {
    const propertyAppreciation = params.propertyValue * Math.pow(
      1 + params.annualPropertyAppreciation / 100 / periodsPerYear,
      row.period
    );
    return {
      periodo: row.period,
      'Valore Immobile': Math.round(propertyAppreciation),
      'Portafoglio Invest.': investment[i]?.portfolioValue ?? 0,
      'Tot. Versato': investment[i]?.totalContributed ?? 0,
    };
  });

  // Dati per valori reali vs nominali
  const realNominalData = schedule.map((row, i) => ({
    periodo: row.period,
    'Rata Nominale': row.payment,
    'Rata Reale': row.realPayment,
    'Portafoglio Nominale': investment[i]?.portfolioValue ?? 0,
    'Portafoglio Reale': investment[i]?.realPortfolioValue ?? 0,
  }));

  // Sampling per dataset grandi (>60 punti)
  const sample = <T,>(data: T[], maxPoints: number): T[] => {
    if (data.length <= maxPoints) return data;
    const step = Math.ceil(data.length / maxPoints);
    const sampled = data.filter((_, i) => i % step === 0);
    // Includi sempre l'ultimo punto
    if (sampled[sampled.length - 1] !== data[data.length - 1]) {
      sampled.push(data[data.length - 1]);
    }
    return sampled;
  };

  const sampledAmort = sample(amortData, 60);
  const sampledComparison = sample(comparisonData, 60);
  const sampledRealNominal = sample(realNominalData, 60);

  return (
    <div className="space-y-8">
      {/* Grafico Ammortamento - Composizione Rata */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Composizione della Rata</h3>
        <p className="text-sm text-gray-500 mb-4">Ripartizione tra quota capitale e quota interessi nel tempo</p>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={sampledAmort}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="periodo" label={{ value: periodLabel, position: 'insideBottom', offset: -5 }} />
            <YAxis tickFormatter={euroTick} />
            <Tooltip formatter={euroTooltip} />
            <Legend />
            <Area type="monotone" dataKey="Capitale" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
            <Area type="monotone" dataKey="Interessi" stackId="1" stroke="#f97316" fill="#f97316" fillOpacity={0.6} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Grafico Debito Residuo */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Evoluzione Debito Residuo</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={sampledAmort}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="periodo" label={{ value: periodLabel, position: 'insideBottom', offset: -5 }} />
            <YAxis tickFormatter={euroTick} />
            <Tooltip formatter={euroTooltip} />
            <Area type="monotone" dataKey="Debito Residuo" stroke="#6366f1" fill="#6366f1" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Confronto Investimento */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Confronto: Immobile vs Investimento Diretto</h3>
        <p className="text-sm text-gray-500 mb-4">
          Valore immobile (rivalutato {params.annualPropertyAppreciation}%/anno) vs portafoglio lump-sum al {params.reinvestmentRate}% annuo
        </p>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={sampledComparison}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="periodo" label={{ value: periodLabel, position: 'insideBottom', offset: -5 }} />
            <YAxis tickFormatter={euroTick} />
            <Tooltip formatter={euroTooltip} />
            <Legend />
            <Line type="monotone" dataKey="Valore Immobile" stroke="#059669" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Portafoglio Invest." stroke="#8b5cf6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Tot. Versato" stroke="#9ca3af" strokeWidth={1} strokeDasharray="5 5" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Valori Reali vs Nominali */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Valori Reali vs Nominali</h3>
        <p className="text-sm text-gray-500 mb-4">
          Effetto dell&apos;inflazione ({params.inflationRate}% annuo) su rate e investimento
        </p>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-600 mb-2">Rata del Prestito</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={sampledRealNominal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="periodo" />
                <YAxis tickFormatter={euroTick} />
                <Tooltip formatter={euroTooltip} />
                <Legend />
                <Line type="monotone" dataKey="Rata Nominale" stroke="#6366f1" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Rata Reale" stroke="#06b6d4" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-600 mb-2">Portafoglio Investimento</h4>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={sampledRealNominal}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="periodo" />
                <YAxis tickFormatter={euroTick} />
                <Tooltip formatter={euroTooltip} />
                <Legend />
                <Line type="monotone" dataKey="Portafoglio Nominale" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Portafoglio Reale" stroke="#14b8a6" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
