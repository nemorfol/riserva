'use client';

import { useState } from 'react';
import { InputParams, AmortizationRow, InvestmentRow, TaxBreakdown, SimulationSummary } from '../lib/types';

interface Props {
  params: InputParams;
  schedule: AmortizationRow[];
  investment: InvestmentRow[];
  taxes: TaxBreakdown;
  summary: SimulationSummary;
}

export default function ExportButtons({ params, schedule, investment, taxes, summary }: Props) {
  const [exporting, setExporting] = useState<'csv' | 'excel' | null>(null);

  const handleCsv = async () => {
    setExporting('csv');
    try {
      const { exportCsv } = await import('../lib/exportCsv');
      exportCsv(params, schedule, investment, taxes, summary);
    } finally {
      setExporting(null);
    }
  };

  const handleExcel = async () => {
    setExporting('excel');
    try {
      const { exportExcel } = await import('../lib/exportExcel');
      await exportExcel(params, schedule, investment, taxes, summary);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex gap-3">
      <button
        onClick={handleCsv}
        disabled={exporting !== null || schedule.length === 0}
        className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium shadow-sm"
      >
        {exporting === 'csv' ? (
          <Spinner />
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )}
        Esporta CSV
      </button>
      <button
        onClick={handleExcel}
        disabled={exporting !== null || schedule.length === 0}
        className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 text-white rounded-lg hover:bg-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium shadow-sm"
      >
        {exporting === 'excel' ? (
          <Spinner />
        ) : (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )}
        Esporta Excel (con grafici)
      </button>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}
