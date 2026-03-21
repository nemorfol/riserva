'use client';

import { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceDot
} from 'recharts';
import { InputParams, SimulationSummary, AmortizationRow, InvestmentRow } from '../lib/types';
import { formatEuro } from '../lib/formatting';
import { getPeriodsPerYear } from '../lib/amortization';

interface Props {
  params: InputParams;
  onChange: (params: InputParams) => void;
  summary: SimulationSummary;
  schedule: AmortizationRow[];
  investment: InvestmentRow[];
  showReal: boolean;
}

// Slider input component
function SliderInput({
  label, value, onChange, min, max, step, suffix, prefix, tooltip,
}: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; suffix?: string; prefix?: string; tooltip?: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-600 flex items-center gap-1">
          {label}
          {tooltip && (
            <span className="relative group">
              <svg className="w-3.5 h-3.5 text-gray-400 cursor-help" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-[10px] bg-gray-800 text-white rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                {tooltip}
              </span>
            </span>
          )}
        </label>
        <span className="text-sm font-bold text-gray-800">
          {prefix}{typeof value === 'number' ? value.toLocaleString('it-IT') : value}{suffix}
        </span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-blue-600"
      />
      <div className="flex justify-between text-[10px] text-gray-300">
        <span>{prefix}{min.toLocaleString('it-IT')}{suffix}</span>
        <span>{prefix}{max.toLocaleString('it-IT')}{suffix}</span>
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const euroTooltipFmt = (value: any) =>
  new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(Number(value) || 0);

export default function DashboardTop({ params, onChange, summary, schedule, investment, showReal }: Props) {
  const update = (key: keyof InputParams, value: number) => {
    onChange({ ...params, [key]: value });
  };

  const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
  const totalYears = params.installments / periodsPerYear;
  const principal = params.propertyValue - params.downPayment;
  const downPct = params.propertyValue > 0 ? ((params.downPayment / params.propertyValue) * 100).toFixed(1) : '0';

  // Calcolo proiezione annuale per grafico
  const projectionData = useMemo(() => {
    if (schedule.length === 0) return [];
    const rInv = params.reinvestmentRate / 100 / periodsPerYear;
    const data: { anno: string; riserva: number; immediata: number }[] = [];

    // Venditore riserva: reinveste acconto + rate
    let riservaCapital = params.downPayment;
    // Venditore immediata: investe tutto subito
    let immediataCapital = params.propertyValue;

    for (let year = 1; year <= totalYears; year++) {
      // Simula un anno di rate
      const startIdx = (year - 1) * periodsPerYear;
      const endIdx = Math.min(year * periodsPerYear, schedule.length);

      for (let i = startIdx; i < endIdx; i++) {
        riservaCapital = (riservaCapital + schedule[i].payment) * (1 + rInv);
        immediataCapital *= (1 + rInv);
      }

      data.push({
        anno: `Anno ${year}`,
        riserva: Math.round(riservaCapital),
        immediata: Math.round(immediataCapital),
      });
    }

    return data;
  }, [schedule, params, periodsPerYear, totalYears]);

  // Calcolo break-even
  const breakEvenYear = useMemo(() => {
    for (let i = 0; i < projectionData.length; i++) {
      if (projectionData[i].riserva >= projectionData[i].immediata) {
        if (i === 0) return 1;
        // Interpolazione lineare
        const prev = projectionData[i - 1];
        const curr = projectionData[i];
        const diffPrev = prev.immediata - prev.riserva;
        const diffCurr = curr.riserva - curr.immediata;
        const fraction = diffPrev / (diffPrev + diffCurr);
        return Math.round((i + fraction) * 10) / 10;
      }
    }
    return null; // Mai raggiunto
  }, [projectionData]);

  // Breakeven point for chart dot
  const breakEvenDot = useMemo(() => {
    if (breakEvenYear === null) return null;
    const idx = Math.min(Math.round(breakEvenYear) - 1, projectionData.length - 1);
    if (idx < 0 || idx >= projectionData.length) return null;
    return { x: projectionData[idx].anno, y: projectionData[idx].riserva };
  }, [breakEvenYear, projectionData]);

  // Vantaggio finale
  const vantaggioRiserva = summary.sellerRiservaReinvested - summary.sellerLumpSum;
  const riservaConviene = vantaggioRiserva > 0;

  // Dettaglio flussi annuali
  const annualFlows = useMemo(() => {
    if (schedule.length === 0) return [];
    const rInv = params.reinvestmentRate / 100 / periodsPerYear;
    const flows: {
      anno: number; debitoResiduo: number; interessiAnno: number;
      incassoNetto: number; capImmediata: number; capRiserva: number;
    }[] = [];

    let riservaCapital = params.downPayment;
    let immediataCapital = params.propertyValue;

    for (let year = 1; year <= totalYears; year++) {
      const startIdx = (year - 1) * periodsPerYear;
      const endIdx = Math.min(year * periodsPerYear, schedule.length);
      const chunk = schedule.slice(startIdx, endIdx);

      let interessiAnno = 0;
      let incassoAnno = 0;
      for (let i = startIdx; i < endIdx; i++) {
        interessiAnno += schedule[i].interest;
        incassoAnno += schedule[i].payment;
        riservaCapital = (riservaCapital + schedule[i].payment) * (1 + rInv);
        immediataCapital *= (1 + rInv);
      }

      const lastInChunk = chunk[chunk.length - 1];
      flows.push({
        anno: year,
        debitoResiduo: lastInChunk?.remainingBalance ?? 0,
        interessiAnno: Math.round(interessiAnno),
        incassoNetto: Math.round(incassoAnno),
        capImmediata: Math.round(immediataCapital),
        capRiserva: Math.round(riservaCapital),
      });
    }
    return flows;
  }, [schedule, params, periodsPerYear, totalYears]);

  return (
    <div className="space-y-5">
      {/* ROW 1: 3 colonne */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Colonna 1: I Dati della Vendita */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-5">I Dati della Vendita</h2>
          <div className="space-y-4">
            <SliderInput
              label="Valore Immobile" value={params.propertyValue}
              onChange={(v) => update('propertyValue', v)}
              min={30000} max={2000000} step={5000} prefix="" suffix=" €"
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <label className="text-sm font-medium text-gray-600">Anticipo (Caparra)</label>
                <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">{downPct}%</span>
              </div>
              <div className="flex gap-2 items-center">
                <input
                  type="range"
                  min={0} max={params.propertyValue} step={1000} value={params.downPayment}
                  onChange={(e) => update('downPayment', parseFloat(e.target.value))}
                  className="flex-1 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-blue-600"
                />
                <span className="text-sm font-bold text-gray-800 w-24 text-right">
                  {params.downPayment.toLocaleString('it-IT')} €
                </span>
              </div>
            </div>
            <SliderInput
              label="Durata Pagamento" value={totalYears}
              onChange={(v) => update('installments', v * periodsPerYear)}
              min={1} max={30} step={1} suffix=" Anni"
            />
            <SliderInput
              label="Tasso Applicato" value={params.annualRate}
              onChange={(v) => update('annualRate', v)}
              min={0} max={15} step={0.1} suffix="%"
              tooltip="Tasso annuo sul capitale finanziato"
            />
            <div className="flex gap-2 pt-1">
              <select
                value={params.paymentFrequency}
                onChange={(e) => onChange({ ...params, paymentFrequency: e.target.value as InputParams['paymentFrequency'] })}
                className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600"
              >
                <option value="monthly">Mensile</option>
                <option value="quarterly">Trimestrale</option>
                <option value="semiannual">Semestrale</option>
                <option value="annual">Annuale</option>
              </select>
              <select
                value={params.amortizationMethod}
                onChange={(e) => onChange({ ...params, amortizationMethod: e.target.value as InputParams['amortizationMethod'] })}
                className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600"
              >
                <option value="french">Francese</option>
                <option value="italian">Italiano</option>
              </select>
            </div>
          </div>
        </div>

        {/* Colonna 2: Il tuo incasso (Riserva) */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-blue-700 mb-4 flex items-center gap-2">
            <span className="text-lg">€</span> Il tuo Incasso (Riserva)
          </h2>
          {schedule.length > 0 ? (
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-gray-500">Rata Mensile:</span>
                <span className="text-3xl font-extrabold text-gray-900">{formatEuro(summary.monthlyPayment)}</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Capitale Finanziato</span>
                  <span className="font-semibold">{formatEuro(principal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Interessi Netti Totali</span>
                  <span className="font-semibold text-green-600">+{formatEuro(summary.totalInterest)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Tasso Effettivo</span>
                  <span className="font-semibold text-blue-600">{summary.effectiveRate.toFixed(1)}%</span>
                </div>
              </div>
              <div className="border-t pt-3 mt-3">
                <div className="text-xs text-gray-400">Capitale finale stimato (reinvestendo tutto):</div>
                <div className="text-2xl font-extrabold text-gray-900">{formatEuro(summary.sellerRiservaReinvested)}</div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Imposta i parametri...</p>
          )}
        </div>

        {/* Colonna 3: Vendita Immediata (Alternativa) */}
        <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-600 mb-4">Vendita Immediata (Alternativa)</h2>
          {schedule.length > 0 ? (
            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <span className="text-sm text-gray-500">Incasso Oggi:</span>
                <span className="text-3xl font-extrabold text-gray-900">{formatEuro(params.propertyValue)}</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Investito al {params.reinvestmentRate}%</span>
                  <span className="font-semibold">Lump-sum</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Rendimento totale</span>
                  <span className="font-semibold text-green-600">+{formatEuro(summary.sellerLumpSum - params.propertyValue)}</span>
                </div>
              </div>
              <div className="border-t pt-3 mt-3">
                <div className="text-xs text-gray-400">Capitale finale stimato (investito al {params.reinvestmentRate}%):</div>
                <div className="text-2xl font-extrabold text-gray-900">{formatEuro(summary.sellerLumpSum)}</div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Imposta i parametri...</p>
          )}
        </div>
      </div>

      {/* ROW 2: Verdetto */}
      {schedule.length > 0 && (
        <div className={`rounded-xl p-4 border-2 flex items-center gap-3 ${
          riservaConviene
            ? 'bg-green-50 border-green-300'
            : 'bg-orange-50 border-orange-300'
        }`}>
          <span className="text-2xl">{riservaConviene ? '✅' : '⚠️'}</span>
          <div>
            <p className="font-bold text-gray-800">
              {riservaConviene
                ? 'Conviene la Riserva di Proprietà'
                : 'Conviene la Vendita Immediata'
              }
            </p>
            <p className="text-sm text-gray-500">
              Vantaggio finale: <strong className={riservaConviene ? 'text-green-700' : 'text-orange-700'}>
                {riservaConviene ? '+' : ''}{formatEuro(vantaggioRiserva)}
              </strong>
              {showReal ? ' (Nominali)' : ' (Nominali)'}
              {breakEvenYear !== null && (
                <span className="ml-2">
                  &middot; Break-even: <strong>Anno {breakEvenYear}</strong>
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* ROW 3: Tasse + Grafico */}
      {schedule.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Colonna sinistra: Tasse e Mercato */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h2 className="text-base font-bold text-gray-800 mb-5">Tasse e Mercato</h2>
            <div className="space-y-4">
              <SliderInput
                label="Tassazione IRPEF (su int.)" value={params.annualIncome}
                onChange={(v) => update('annualIncome', v)}
                min={0} max={100000} step={1000} suffix=" €"
                tooltip="Reddito annuo lordo del venditore per calcolo aliquota marginale"
              />
              <SliderInput
                label="Rend. Vendita Immediata" value={params.reinvestmentRate}
                onChange={(v) => update('reinvestmentRate', v)}
                min={0} max={15} step={0.1} suffix="%"
                tooltip="Tasso di rendimento se il venditore investe il ricavato"
              />
              <SliderInput
                label="Rivalutazione Immobile" value={params.annualPropertyAppreciation}
                onChange={(v) => update('annualPropertyAppreciation', v)}
                min={-5} max={10} step={0.1} suffix="%"
                tooltip="Rivalutazione annua del valore dell'immobile"
              />
              <SliderInput
                label="Inflazione Media Attesa" value={params.inflationRate}
                onChange={(v) => update('inflationRate', v)}
                min={0} max={10} step={0.1} suffix="%"
                tooltip="Per calcolo valori reali"
              />
              <div className="flex gap-2 pt-1">
                <select
                  value={params.propertyType}
                  onChange={(e) => onChange({ ...params, propertyType: e.target.value as InputParams['propertyType'] })}
                  className="flex-1 text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600"
                >
                  <option value="prima_casa">Prima Casa</option>
                  <option value="seconda_casa">Seconda Casa</option>
                </select>
              </div>
            </div>
          </div>

          {/* Colonna destra (2/3): Grafico proiezione */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <h2 className="text-base font-bold text-gray-800 mb-1">
              Proiezione del Capitale (Mesi 1 - {schedule.length})
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={projectionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="anno" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v: number) => `€${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={euroTooltipFmt} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="riserva" name="Riserva di Proprietà" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="immediata" name="Vendita Immediata" stroke="#9ca3af" strokeWidth={2} dot={{ r: 2 }} />
                {breakEvenDot && (
                  <ReferenceDot x={breakEvenDot.x} y={breakEvenDot.y} r={6} fill="#f59e0b" stroke="#fff" strokeWidth={2} />
                )}
              </LineChart>
            </ResponsiveContainer>
            {breakEvenYear !== null && (
              <p className="text-center text-xs text-gray-400 mt-1">
                Il punto di sorpasso (Break-even) avviene attorno all&apos; <strong>Anno {breakEvenYear}</strong>.
              </p>
            )}
            {breakEvenYear === null && (
              <p className="text-center text-xs text-gray-400 mt-1">
                La riserva non raggiunge il break-even nel periodo analizzato.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ROW 4: Dettaglio Flussi Annuali */}
      {annualFlows.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-800">Dettaglio Flussi Annuali</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold text-gray-500 text-xs uppercase">Anno</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-gray-500 text-xs uppercase">Debito Residuo</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-gray-500 text-xs uppercase">Interessi Maturati</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-blue-600 text-xs uppercase">Incasso Netto</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-gray-500 text-xs uppercase">Cap. V. Immediata</th>
                  <th className="px-4 py-2.5 text-right font-semibold text-blue-600 text-xs uppercase">Cap. Riserva</th>
                </tr>
              </thead>
              <tbody>
                {annualFlows.map((row, i) => (
                  <tr key={row.anno} className={`border-t border-gray-100 ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                    <td className="px-4 py-2 font-medium text-gray-700">{row.anno}</td>
                    <td className="px-4 py-2 text-right text-gray-600">{formatEuro(row.debitoResiduo)}</td>
                    <td className="px-4 py-2 text-right text-gray-600">{formatEuro(row.interessiAnno)}</td>
                    <td className="px-4 py-2 text-right text-blue-700 font-semibold">{formatEuro(row.incassoNetto)}</td>
                    <td className="px-4 py-2 text-right text-gray-600">{formatEuro(row.capImmediata)}</td>
                    <td className="px-4 py-2 text-right text-blue-700 font-semibold">{formatEuro(row.capRiserva)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
