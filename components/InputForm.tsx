'use client';

import { InputParams } from '../lib/types';

interface Props {
  params: InputParams;
  onChange: (params: InputParams) => void;
}

export default function InputForm({ params, onChange }: Props) {
  const update = (key: keyof InputParams, value: string | number) => {
    onChange({ ...params, [key]: value });
  };

  const numField = (
    label: string,
    key: keyof InputParams,
    opts: { min?: number; max?: number; step?: number; suffix?: string; prefix?: string } = {}
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        {opts.prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{opts.prefix}</span>
        )}
        <input
          type="number"
          value={params[key] as number}
          onChange={(e) => update(key, parseFloat(e.target.value) || 0)}
          min={opts.min ?? 0}
          max={opts.max}
          step={opts.step ?? 1}
          className={`w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200 ${opts.prefix ? 'pl-7' : ''} ${opts.suffix ? 'pr-8' : ''}`}
        />
        {opts.suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{opts.suffix}</span>
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg shadow-gray-200/50 p-6 sm:p-8 border border-gray-100">
      <h2 className="text-xl font-extrabold text-gray-800 mb-6 tracking-tight">
        Parametri della Simulazione
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Immobile */}
        <div className="col-span-full">
          <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-blue-100">Immobile</h3>
        </div>

        {numField('Valore Immobile', 'propertyValue', { prefix: '€', step: 1000 })}
        {numField('Acconto', 'downPayment', { prefix: '€', step: 1000 })}
        {numField('Rivalutazione Annua Immobile', 'annualPropertyAppreciation', { suffix: '%', step: 0.1, min: -10, max: 20 })}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipologia</label>
          <select
            value={params.propertyType}
            onChange={(e) => update('propertyType', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200"
          >
            <option value="prima_casa">Prima Casa</option>
            <option value="seconda_casa">Seconda Casa</option>
          </select>
        </div>

        {/* Finanziamento */}
        <div className="col-span-full mt-4">
          <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-blue-100">Finanziamento</h3>
        </div>

        {numField('Tasso Annuo Prestito', 'annualRate', { suffix: '%', step: 0.1, max: 30 })}
        {numField('Numero Rate', 'installments', { min: 1, max: 600 })}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Frequenza Pagamento</label>
          <select
            value={params.paymentFrequency}
            onChange={(e) => update('paymentFrequency', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200"
          >
            <option value="monthly">Mensile</option>
            <option value="quarterly">Trimestrale</option>
            <option value="semiannual">Semestrale</option>
            <option value="annual">Annuale</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tipo Ammortamento</label>
          <select
            value={params.amortizationMethod}
            onChange={(e) => update('amortizationMethod', e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-gray-50/50 focus:bg-white focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200"
          >
            <option value="french">Francese (rata costante)</option>
            <option value="italian">Italiano (capitale costante)</option>
          </select>
        </div>

        {/* Parametri Economici */}
        <div className="col-span-full mt-4">
          <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2 after:content-[''] after:flex-1 after:h-px after:bg-blue-100">Parametri Economici</h3>
        </div>

        {numField('Tasso Reinvestimento Alternativo', 'reinvestmentRate', { suffix: '%', step: 0.1, max: 30 })}
        {numField('Tasso Inflazione Annuo', 'inflationRate', { suffix: '%', step: 0.1, min: -5, max: 20 })}
        {numField('Reddito Annuo Lordo (per IRPEF)', 'annualIncome', { prefix: '€', step: 1000 })}
      </div>

      {/* Riepilogo importo finanziato */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200/60">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-600">Importo Finanziato:</span>
          <span className="font-bold text-blue-700 text-lg">
            {new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(
              Math.max(0, params.propertyValue - params.downPayment)
            )}
          </span>
        </div>
        <div className="flex justify-between items-center text-sm mt-1">
          <span className="text-gray-600">LTV (Loan-to-Value):</span>
          <span className="font-semibold text-blue-700">
            {params.propertyValue > 0
              ? ((1 - params.downPayment / params.propertyValue) * 100).toFixed(1)
              : '0.0'}%
          </span>
        </div>
      </div>
    </div>
  );
}
