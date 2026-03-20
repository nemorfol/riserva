'use client';

import { TaxBreakdown } from '../lib/types';
import { formatEuro } from '../lib/formatting';

interface Props {
  taxes: TaxBreakdown;
  totalInterest: number;
}

export default function TaxSummary({ taxes, totalInterest }: Props) {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="p-5 border-b border-gray-100">
        <h3 className="text-lg font-bold text-gray-800">Tassazione e Costi</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-0">
        {/* Costi Acquirente */}
        <div className="p-5 border-b lg:border-b-0 lg:border-r border-gray-100">
          <h4 className="text-sm font-semibold text-blue-600 uppercase tracking-wide mb-4">
            Costi Acquirente
          </h4>
          <table className="w-full text-sm">
            <tbody>
              <TaxRow label="Imposta di Registro" value={taxes.registrationTax} />
              <TaxRow label="Imposta Catastale" value={taxes.cadastralTax} />
              <TaxRow label="Imposta Ipotecaria" value={taxes.mortgageTax} />
              <TaxRow label="Spese Notarili (stima)" value={taxes.notaryFees} />
              <tr className="border-t border-gray-200">
                <td className="py-2 font-bold text-gray-800">Totale Costi Acquirente</td>
                <td className="py-2 text-right font-bold text-blue-700">{formatEuro(taxes.totalBuyerCosts)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tassazione Venditore - IRPEF */}
        <div className="p-5">
          <h4 className="text-sm font-semibold text-orange-600 uppercase tracking-wide mb-4">
            IRPEF Venditore sugli Interessi
          </h4>
          <p className="text-xs text-gray-500 mb-3">
            Tassazione marginale sugli interessi percepiti ({formatEuro(totalInterest)})
          </p>

          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500">
                <th className="pb-2 text-left font-medium">Scaglione</th>
                <th className="pb-2 text-right font-medium">Aliquota</th>
                <th className="pb-2 text-right font-medium">Imponibile</th>
                <th className="pb-2 text-right font-medium">Imposta</th>
              </tr>
            </thead>
            <tbody>
              {taxes.irpefDetails.map((detail, i) => (
                <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50/50'}>
                  <td className="py-1.5 text-gray-700">{detail.bracket}</td>
                  <td className="py-1.5 text-right text-gray-600">{detail.rate}%</td>
                  <td className="py-1.5 text-right text-gray-700">{formatEuro(detail.taxableInBracket)}</td>
                  <td className="py-1.5 text-right text-orange-600">{formatEuro(detail.tax)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-gray-200">
                <td colSpan={3} className="py-2 font-bold text-gray-800">Totale IRPEF Venditore</td>
                <td className="py-2 text-right font-bold text-orange-700">{formatEuro(taxes.irpefOnInterest)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Note */}
      <div className="p-4 bg-amber-50 border-t border-amber-200 text-xs text-amber-800">
        <strong>Note:</strong> I valori sono indicativi. L&apos;imposta di registro nella vendita con riserva di proprietà
        si applica al momento della stipula dell&apos;atto. Gli interessi percepiti dal venditore sono soggetti a
        tassazione IRPEF come redditi diversi. Si consiglia di consultare un professionista per il caso specifico.
        Scaglioni IRPEF aggiornati al 2024-2025 (3 scaglioni).
      </div>
    </div>
  );
}

function TaxRow({ label, value }: { label: string; value: number }) {
  return (
    <tr>
      <td className="py-1.5 text-gray-700">{label}</td>
      <td className="py-1.5 text-right text-gray-800">{formatEuro(value)}</td>
    </tr>
  );
}
