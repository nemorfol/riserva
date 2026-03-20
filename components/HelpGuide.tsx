'use client';

import { useState } from 'react';

interface HelpSection {
  id: string;
  title: string;
  icon: string;
  content: React.ReactNode;
}

export default function HelpGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('intro');

  const sections: HelpSection[] = [
    {
      id: 'intro',
      title: 'Introduzione',
      icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Benvenuto nel Simulatore</h3>
          <p className="text-gray-600 leading-relaxed">
            Questo simulatore ti permette di analizzare in dettaglio una <strong>vendita immobiliare con riserva
            della proprietà</strong> (art. 1523-1526 del Codice Civile italiano). Puoi confrontare il costo
            dell&apos;acquisto con un investimento alternativo, calcolare la tassazione IRPEF e visualizzare
            l&apos;impatto dell&apos;inflazione.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Cos&apos;è la Riserva di Proprietà?</h4>
            <p className="text-blue-700 text-sm leading-relaxed">
              La vendita con riserva della proprietà è un contratto in cui l&apos;acquirente entra in possesso
              dell&apos;immobile pagando a rate, ma la proprietà resta al venditore fino al pagamento dell&apos;ultima
              rata. È un&apos;alternativa al mutuo bancario, dove il venditore funge da finanziatore.
            </p>
          </div>
          <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
            <h4 className="font-semibold text-amber-800 mb-2">Come usare il simulatore</h4>
            <ol className="text-amber-700 text-sm space-y-1 list-decimal list-inside">
              <li>Inserisci i parametri dell&apos;operazione nella sezione <em>Parametri</em></li>
              <li>Consulta le <em>card riepilogative</em> per una visione d&apos;insieme</li>
              <li>Naviga tra le tab <em>Grafici</em>, <em>Piano Ammortamento</em>, <em>Investimento Alt.</em> e <em>Tassazione</em></li>
              <li>Usa i pulsanti <em>Esporta</em> per scaricare i dati in CSV o Excel</li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: 'parametri',
      title: 'Parametri di Input',
      icon: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Sezione Parametri della Simulazione</h3>
          <p className="text-gray-600 text-sm">
            Questa è la prima sezione visibile nella pagina. Contiene tutti i campi di input organizzati in tre gruppi.
          </p>

          {/* Screenshot placeholder with visual guide */}
          <ScreenCapture title="Parametri della Simulazione" color="blue">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white rounded p-2 border">
                <div className="text-gray-400 mb-1">Valore Immobile</div>
                <div className="font-mono text-gray-700">€ 200.000</div>
              </div>
              <div className="bg-white rounded p-2 border">
                <div className="text-gray-400 mb-1">Acconto</div>
                <div className="font-mono text-gray-700">€ 40.000</div>
              </div>
              <div className="bg-white rounded p-2 border">
                <div className="text-gray-400 mb-1">Tasso Annuo</div>
                <div className="font-mono text-gray-700">4,50%</div>
              </div>
              <div className="bg-white rounded p-2 border">
                <div className="text-gray-400 mb-1">Numero Rate</div>
                <div className="font-mono text-gray-700">240</div>
              </div>
            </div>
          </ScreenCapture>

          <h4 className="font-semibold text-gray-700 mt-6">Immobile</h4>
          <dl className="space-y-3">
            <ParamHelp
              name="Valore Immobile"
              desc="Il prezzo di vendita concordato per l'immobile, espresso in Euro. Questo è il valore totale
                che l'acquirente dovrà corrispondere al venditore."
              example="€ 200.000 per un appartamento medio in città"
            />
            <ParamHelp
              name="Acconto"
              desc="L'importo versato immediatamente dall'acquirente alla stipula del contratto.
                La differenza tra il valore dell'immobile e l'acconto costituisce l'importo finanziato
                (pagato a rate con interessi)."
              example="€ 40.000 (20% del valore dell'immobile)"
              tip="Un acconto più alto riduce l'importo finanziato e quindi il totale degli interessi pagati."
            />
            <ParamHelp
              name="Rivalutazione Annua Immobile"
              desc="Il tasso percentuale annuo di apprezzamento previsto per l'immobile.
                Serve a stimare il valore futuro della proprietà alla fine del piano di pagamento."
              example="1,5% annuo corrisponde a una crescita moderata del mercato immobiliare"
              tip="Valori storici in Italia: 0-3% annuo. Nelle grandi città può essere più alto. In zone periferiche può essere negativo."
            />
            <ParamHelp
              name="Tipologia"
              desc="'Prima Casa' o 'Seconda Casa'. Influisce sulle imposte: la prima casa gode di
                aliquote agevolate (imposta di registro al 2% invece del 9%)."
              example="Prima Casa per la residenza principale"
            />
          </dl>

          <h4 className="font-semibold text-gray-700 mt-6">Finanziamento</h4>
          <dl className="space-y-3">
            <ParamHelp
              name="Tasso Annuo Prestito"
              desc="Il tasso di interesse annuo (TAN) applicato sull'importo finanziato.
                Nella riserva di proprietà, il venditore e l'acquirente concordano liberamente
                questo tasso. Non è un mutuo bancario, quindi il tasso può essere diverso da quelli di mercato."
              example="4,50% annuo — comparabile con un mutuo a tasso fisso"
              tip="Il tasso viene convertito automaticamente in base alla frequenza di pagamento scelta (mensile = tasso/12, trimestrale = tasso/4, ecc.)."
            />
            <ParamHelp
              name="Numero Rate"
              desc="Il numero totale di rate in cui viene suddiviso il pagamento dell'importo finanziato.
                Combinato con la frequenza di pagamento, determina la durata complessiva del piano."
              example="240 rate mensili = 20 anni | 80 rate trimestrali = 20 anni"
            />
            <ParamHelp
              name="Frequenza Pagamento"
              desc="La cadenza con cui l'acquirente versa le rate al venditore. Opzioni disponibili:
                Mensile (12 rate/anno), Trimestrale (4 rate/anno), Semestrale (2 rate/anno), Annuale (1 rata/anno)."
              tip="La frequenza influenza il calcolo degli interessi: con rate più frequenti, gli interessi totali sono leggermente inferiori
                perché il capitale viene rimborsato più rapidamente."
            />
            <ParamHelp
              name="Tipo Ammortamento"
              desc={<>
                <strong>Francese (rata costante):</strong> La rata è sempre uguale. All&apos;inizio si pagano
                più interessi e meno capitale; verso la fine, il rapporto si inverte. Formula:
                Rata = C × r / (1 - (1+r)^(-n)).
                <br /><br />
                <strong>Italiano (capitale costante):</strong> La quota capitale è fissa in ogni rata (C/n).
                Gli interessi calano perché il debito residuo diminuisce. Le prime rate sono più alte,
                le ultime più basse. Interessi totali inferiori rispetto al francese.
              </>}
              tip="L'ammortamento alla francese è il più comune nei mutui. L'italiano è vantaggioso per chi può permettersi rate iniziali più alte."
            />
          </dl>

          <h4 className="font-semibold text-gray-700 mt-6">Parametri Economici</h4>
          <dl className="space-y-3">
            <ParamHelp
              name="Tasso Reinvestimento Alternativo"
              desc="Il rendimento annuo atteso se, anziché acquistare l'immobile, l'acquirente
                investisse lo stesso denaro (acconto + rate) in uno strumento finanziario alternativo
                (es. ETF azionario, obbligazioni, fondi)."
              example="6% annuo — rendimento storico medio di un portafoglio azionario diversificato"
              tip="Questo tasso serve per il confronto 'Acquisto Immobile vs Investimento Finanziario'.
                Un tasso più alto rende l'investimento alternativo più attraente rispetto all'acquisto."
            />
            <ParamHelp
              name="Tasso Inflazione Annuo"
              desc="Il tasso di inflazione previsto, usato per calcolare i valori reali (al netto della
                perdita di potere d'acquisto). Permette di confrontare i flussi di cassa in termini
                di potere d'acquisto effettivo."
              example="2% annuo — obiettivo della BCE per l'area Euro"
              tip="Con inflazione al 2%, una rata di €1.000 oggi avrà il potere d'acquisto di circa €820 tra 10 anni."
            />
            <ParamHelp
              name="Reddito Annuo Lordo"
              desc="Il reddito annuo lordo del venditore, necessario per calcolare l'aliquota IRPEF marginale
                sugli interessi percepiti. Gli interessi della riserva di proprietà si sommano al reddito
                esistente del venditore."
              example="€ 35.000 — reddito medio da lavoro dipendente"
              tip="L'IRPEF si calcola in modo progressivo: gli interessi vengono tassati all'aliquota marginale
                del venditore (23%, 35% o 43% a seconda dello scaglione in cui cadono)."
            />
          </dl>
        </div>
      ),
    },
    {
      id: 'riepilogo',
      title: 'Card Riepilogative',
      icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Card Riepilogative</h3>
          <p className="text-gray-600 text-sm">
            Subito sotto i parametri appaiono 8 card con i risultati chiave della simulazione.
          </p>

          <ScreenCapture title="Riepilogo Risultati" color="green">
            <div className="grid grid-cols-4 gap-2 text-xs">
              {['Totale Pagato', 'Rata Periodica', 'Invest. Alternativo', 'Valore Immobile'].map((l) => (
                <div key={l} className="bg-white rounded p-2 border-l-4 border-blue-400">
                  <div className="text-gray-400 text-[10px]">{l}</div>
                  <div className="font-bold text-gray-700">€ XXX</div>
                </div>
              ))}
            </div>
          </ScreenCapture>

          <dl className="space-y-3">
            <ParamHelp
              name="Totale Pagato"
              desc="La somma di acconto + tutte le rate versate. Rappresenta l'esborso complessivo dell'acquirente in termini nominali."
            />
            <ParamHelp
              name="Rata Periodica"
              desc="L'importo della singola rata. Nel metodo francese è costante; nell'italiano è la rata iniziale (la più alta)."
            />
            <ParamHelp
              name="Investimento Alternativo"
              desc="Il valore finale del portafoglio se lo stesso denaro fosse stato investito al tasso di reinvestimento scelto."
            />
            <ParamHelp
              name="Valore Immobile Finale"
              desc="Il valore stimato dell'immobile alla fine del piano, considerando la rivalutazione annua impostata."
            />
            <ParamHelp
              name="Totale Interessi"
              desc="La somma di tutti gli interessi pagati sull'importo finanziato. Differenza tra totale pagato e capitale finanziato."
            />
            <ParamHelp
              name="Totale Pagato (Reale)"
              desc="Il totale pagato espresso in potere d'acquisto attuale, deflazionato per il tasso di inflazione."
            />
            <ParamHelp
              name="Interessi Reali"
              desc="Gli interessi pagati in termini di potere d'acquisto reale. Con alta inflazione, il costo reale degli interessi si riduce."
            />
            <ParamHelp
              name="Costo Opportunità"
              desc="La differenza tra il valore finale dell'investimento alternativo e il valore finale dell'immobile.
                Se positivo, l'investimento alternativo avrebbe reso di più; se negativo, l'immobile è stata la scelta migliore."
            />
          </dl>
        </div>
      ),
    },
    {
      id: 'ammortamento',
      title: 'Piano di Ammortamento',
      icon: 'M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Piano di Ammortamento</h3>
          <p className="text-gray-600 text-sm">
            La tab &quot;Piano Ammortamento&quot; mostra la tabella completa di tutte le rate con il dettaglio
            della composizione di ciascuna.
          </p>

          <ScreenCapture title="Piano di Ammortamento" color="emerald">
            <div className="overflow-x-auto">
              <table className="w-full text-[10px]">
                <thead>
                  <tr className="bg-emerald-100">
                    <th className="p-1">Mese</th>
                    <th className="p-1">Rata</th>
                    <th className="p-1">Capitale</th>
                    <th className="p-1">Interessi</th>
                    <th className="p-1">Debito Res.</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3].map(i => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                      <td className="p-1 text-center">{i}</td>
                      <td className="p-1 text-right">€ 1.013</td>
                      <td className="p-1 text-right text-green-600">€ 413</td>
                      <td className="p-1 text-right text-orange-500">€ 600</td>
                      <td className="p-1 text-right">€ 159.587</td>
                    </tr>
                  ))}
                  <tr><td className="p-1 text-center text-gray-400">...</td><td colSpan={4}></td></tr>
                </tbody>
              </table>
            </div>
          </ScreenCapture>

          <h4 className="font-semibold text-gray-700">Colonne della tabella</h4>
          <dl className="space-y-3">
            <ParamHelp name="Periodo" desc="Il numero progressivo della rata (mese, trimestre, semestre o anno a seconda della frequenza scelta)." />
            <ParamHelp name="Rata" desc="L'importo totale versato nel periodo (quota capitale + quota interessi)." />
            <ParamHelp name="Capitale" desc="La parte della rata destinata al rimborso del debito. Nel metodo francese cresce nel tempo; nell'italiano è costante." />
            <ParamHelp name="Interessi" desc="La parte della rata che remunera il venditore. Calcolata come: Debito Residuo × Tasso Periodico." />
            <ParamHelp name="Debito Residuo" desc="L'importo ancora da rimborsare dopo il pagamento della rata corrente." />
            <ParamHelp name="Tot. Pagato" desc="La somma cumulata di tutte le rate versate fino al periodo corrente." />
            <ParamHelp
              name="Rata Reale / Debito Reale"
              desc="Valori deflazionati per l'inflazione (visibili attivando il toggle 'Valori Reali'). Mostrano il potere d'acquisto effettivo."
              tip="Se il tasso d'inflazione è 2%, una rata di €1.000 al mese 120 ha un valore reale di circa €820."
            />
          </dl>

          <div className="bg-gray-50 rounded-lg p-4 border">
            <h4 className="font-semibold text-gray-700 mb-2">Funzionalità</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>Le prime 24 rate sono visibili di default, clicca &quot;Mostra tutte le rate&quot; per la tabella completa</li>
              <li>La riga &quot;Totale&quot; in fondo mostra i totali cumulati</li>
              <li>La tabella è scrollabile orizzontalmente su mobile</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'grafici',
      title: 'Grafici',
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Grafici Interattivi</h3>
          <p className="text-gray-600 text-sm">
            La tab &quot;Grafici&quot; presenta 4 visualizzazioni interattive. Passando il mouse sui grafici
            si vede il tooltip con i valori puntuali.
          </p>

          <h4 className="font-semibold text-gray-700 mt-4">1. Composizione della Rata</h4>
          <ScreenCapture title="Composizione della Rata" color="orange">
            <div className="h-20 flex items-end gap-[2px]">
              {Array.from({ length: 20 }, (_, i) => {
                const greenH = 15 + i * 2.5;
                const orangeH = 55 - i * 2.5;
                return (
                  <div key={i} className="flex-1 flex flex-col-reverse">
                    <div style={{ height: greenH }} className="bg-emerald-400 rounded-t-sm" />
                    <div style={{ height: orangeH }} className="bg-orange-400" />
                  </div>
                );
              })}
            </div>
            <div className="flex gap-3 mt-2 text-[10px]">
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-emerald-400 rounded-sm inline-block" /> Capitale</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 bg-orange-400 rounded-sm inline-block" /> Interessi</span>
            </div>
          </ScreenCapture>
          <p className="text-sm text-gray-600">
            Grafico ad area impilata che mostra come ogni rata è suddivisa tra quota capitale (verde) e
            quota interessi (arancione). Nel metodo francese si vede chiaramente il &quot;crossover&quot;:
            all&apos;inizio prevalgono gli interessi, verso la fine prevale il capitale.
          </p>

          <h4 className="font-semibold text-gray-700 mt-6">2. Evoluzione Debito Residuo</h4>
          <ScreenCapture title="Debito Residuo" color="indigo">
            <div className="h-16 relative">
              <svg viewBox="0 0 200 60" className="w-full h-full">
                <path d="M0,5 Q50,5 100,25 T200,55" fill="none" stroke="#6366f1" strokeWidth="2" />
                <path d="M0,5 Q50,5 100,25 T200,55 L200,60 L0,60 Z" fill="#6366f1" opacity="0.15" />
              </svg>
            </div>
          </ScreenCapture>
          <p className="text-sm text-gray-600">
            Mostra la discesa del debito residuo nel tempo. Nel metodo francese la curva è convessa
            (lenta all&apos;inizio, rapida alla fine); nell&apos;italiano è lineare.
          </p>

          <h4 className="font-semibold text-gray-700 mt-6">3. Confronto Immobile vs Investimento</h4>
          <ScreenCapture title="Confronto Investimento" color="purple">
            <div className="h-16 relative">
              <svg viewBox="0 0 200 60" className="w-full h-full">
                <path d="M0,55 Q100,40 200,10" fill="none" stroke="#3b82f6" strokeWidth="2" />
                <path d="M0,55 Q100,30 200,5" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                <path d="M0,55 L200,15" fill="none" stroke="#9ca3af" strokeWidth="1" strokeDasharray="4" />
              </svg>
              <div className="flex gap-3 mt-1 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-3 h-1 bg-blue-500 inline-block" /> Equity Immobile</span>
                <span className="flex items-center gap-1"><span className="w-3 h-1 bg-purple-500 inline-block" /> Portafoglio</span>
                <span className="flex items-center gap-1"><span className="w-3 h-1 bg-gray-400 inline-block border-dashed" /> Versato</span>
              </div>
            </div>
          </ScreenCapture>
          <p className="text-sm text-gray-600">
            Confronta 4 grandezze: il valore dell&apos;immobile nel tempo (con rivalutazione), l&apos;equity
            accumulata (capitale rimborsato + acconto), il valore del portafoglio alternativo e il totale
            versato. Permette di visualizzare quale opzione &quot;vince&quot; nel tempo.
          </p>

          <h4 className="font-semibold text-gray-700 mt-6">4. Valori Reali vs Nominali</h4>
          <ScreenCapture title="Reale vs Nominale" color="teal">
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center text-[10px] text-gray-500">
                <div className="h-12 relative">
                  <svg viewBox="0 0 100 40" className="w-full h-full">
                    <line x1="0" y1="20" x2="100" y2="20" stroke="#6366f1" strokeWidth="2" />
                    <line x1="0" y1="20" x2="100" y2="30" stroke="#06b6d4" strokeWidth="2" strokeDasharray="3" />
                  </svg>
                </div>
                Rata del Prestito
              </div>
              <div className="text-center text-[10px] text-gray-500">
                <div className="h-12 relative">
                  <svg viewBox="0 0 100 40" className="w-full h-full">
                    <path d="M0,35 Q50,20 100,5" fill="none" stroke="#8b5cf6" strokeWidth="2" />
                    <path d="M0,35 Q50,25 100,12" fill="none" stroke="#14b8a6" strokeWidth="2" strokeDasharray="3" />
                  </svg>
                </div>
                Portafoglio
              </div>
            </div>
          </ScreenCapture>
          <p className="text-sm text-gray-600">
            Due grafici affiancati che mostrano l&apos;effetto dell&apos;inflazione. La linea continua è il
            valore nominale, la tratteggiata il valore reale. Più alto è il tasso di inflazione, maggiore
            è la forbice tra i due.
          </p>
        </div>
      ),
    },
    {
      id: 'investimento',
      title: 'Investimento Alternativo',
      icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Simulazione Investimento Alternativo</h3>
          <p className="text-gray-600 text-sm">
            Questa sezione simula lo scenario &quot;E se invece di comprare, investissi?&quot;.
          </p>

          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <h4 className="font-semibold text-purple-800 mb-2">Come funziona il calcolo</h4>
            <ol className="text-purple-700 text-sm space-y-2 list-decimal list-inside">
              <li><strong>Periodo 0:</strong> L&apos;acconto viene investito immediatamente</li>
              <li><strong>Ogni periodo:</strong> Si aggiunge al portafoglio un importo pari alla rata del prestito</li>
              <li><strong>Rendimento:</strong> Il portafoglio cresce al tasso di reinvestimento composto per periodo</li>
              <li><strong>Confronto:</strong> A fine piano, si confronta il portafoglio con il valore dell&apos;immobile</li>
            </ol>
          </div>

          <ScreenCapture title="Tabella Investimento Alternativo" color="purple">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="bg-purple-100">
                  <th className="p-1">Periodo</th>
                  <th className="p-1">Versamento</th>
                  <th className="p-1">Tot. Versato</th>
                  <th className="p-1">Portafoglio</th>
                  <th className="p-1">Rendimento</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3].map(i => (
                  <tr key={i}>
                    <td className="p-1 text-center">{i}</td>
                    <td className="p-1 text-right">€ 1.013</td>
                    <td className="p-1 text-right">€ {(41013 * i).toLocaleString('it-IT')}</td>
                    <td className="p-1 text-right text-purple-600">€ {(41200 * i).toLocaleString('it-IT')}</td>
                    <td className="p-1 text-right text-green-600">€ {(187 * i).toLocaleString('it-IT')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScreenCapture>

          <dl className="space-y-3">
            <ParamHelp name="Versamento" desc="L'importo investito nel periodo, uguale alla rata del piano di ammortamento." />
            <ParamHelp name="Tot. Versato" desc="La somma cumulata di tutti i versamenti (acconto + rate)." />
            <ParamHelp name="Val. Portafoglio" desc="Il valore di mercato del portafoglio, inclusi i rendimenti composti." />
            <ParamHelp name="Rendimento" desc="La differenza tra il valore del portafoglio e il totale versato (plusvalenza)." />
            <ParamHelp name="Val. Reale" desc="Il valore del portafoglio in termini reali, deflazionato per l'inflazione." />
          </dl>

          <div className="bg-amber-50 rounded-lg p-4 border border-amber-200 text-sm text-amber-800">
            <strong>Nota importante:</strong> La simulazione assume un rendimento costante e non considera
            la volatilità dei mercati, i costi di gestione del fondo, la tassazione sulle plusvalenze (26%)
            né i benefici fiscali eventualmente legati all&apos;immobile (es. bonus prima casa). Il confronto
            è puramente indicativo.
          </div>
        </div>
      ),
    },
    {
      id: 'tasse',
      title: 'Tassazione e Costi',
      icon: 'M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2zM10 8.5a.5.5 0 11-1 0 .5.5 0 011 0zm5 5a.5.5 0 11-1 0 .5.5 0 011 0z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Tassazione e Costi</h3>
          <p className="text-gray-600 text-sm">
            La tab &quot;Tassazione&quot; mostra il dettaglio dei costi fiscali sia per l&apos;acquirente che per il venditore.
          </p>

          <h4 className="font-semibold text-gray-700 mt-4">Costi Acquirente</h4>
          <ScreenCapture title="Costi Acquirente" color="blue">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between"><span>Imposta di Registro</span><span className="font-mono">€ 4.000</span></div>
              <div className="flex justify-between"><span>Imposta Catastale</span><span className="font-mono">€ 50</span></div>
              <div className="flex justify-between"><span>Imposta Ipotecaria</span><span className="font-mono">€ 50</span></div>
              <div className="flex justify-between"><span>Spese Notarili</span><span className="font-mono">€ 2.500</span></div>
              <div className="flex justify-between border-t pt-1 font-bold"><span>Totale</span><span className="font-mono text-blue-600">€ 6.600</span></div>
            </div>
          </ScreenCapture>
          <dl className="space-y-3">
            <ParamHelp
              name="Imposta di Registro"
              desc={<>
                <strong>Prima Casa:</strong> 2% del prezzo di vendita (minimo € 1.000).<br/>
                <strong>Seconda Casa:</strong> 9% del prezzo di vendita (minimo € 1.000).<br/>
                Nella riserva di proprietà, l&apos;imposta si applica sull&apos;intero prezzo al momento
                della stipula dell&apos;atto, non al momento del trasferimento effettivo.
              </>}
            />
            <ParamHelp name="Imposta Catastale" desc="Importo fisso di € 50." />
            <ParamHelp name="Imposta Ipotecaria" desc="Importo fisso di € 50." />
            <ParamHelp name="Spese Notarili" desc="Stima orientativa degli onorari notarili, calcolata in base al valore dell'immobile su una scala degressiva." />
          </dl>

          <h4 className="font-semibold text-gray-700 mt-6">IRPEF Venditore</h4>
          <ScreenCapture title="IRPEF sugli Interessi" color="orange">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="bg-orange-100">
                  <th className="p-1 text-left">Scaglione</th>
                  <th className="p-1 text-right">Aliquota</th>
                  <th className="p-1 text-right">Imposta</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="p-1">€ 0 - € 28.000</td><td className="p-1 text-right">23%</td><td className="p-1 text-right text-orange-600">€ 6.440</td></tr>
                <tr className="bg-orange-50"><td className="p-1">€ 28.001 - € 50.000</td><td className="p-1 text-right">35%</td><td className="p-1 text-right text-orange-600">€ 7.700</td></tr>
                <tr><td className="p-1">Oltre € 50.000</td><td className="p-1 text-right">43%</td><td className="p-1 text-right text-orange-600">€ XXX</td></tr>
              </tbody>
            </table>
          </ScreenCapture>
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 text-sm text-blue-800">
            <h4 className="font-semibold mb-2">Come si calcola l&apos;IRPEF marginale</h4>
            <p>
              Gli interessi percepiti dal venditore si sommano al suo reddito annuo. L&apos;IRPEF viene
              calcolata sulla differenza tra l&apos;imposta totale (reddito + interessi) e l&apos;imposta
              sul solo reddito. Questo dà l&apos;aliquota effettiva <em>marginale</em>.
            </p>
            <p className="mt-2">
              <strong>Scaglioni IRPEF 2024-2025:</strong>
            </p>
            <ul className="mt-1 space-y-1">
              <li>Fino a € 28.000: <strong>23%</strong></li>
              <li>Da € 28.001 a € 50.000: <strong>35%</strong></li>
              <li>Oltre € 50.000: <strong>43%</strong></li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      id: 'export',
      title: 'Esportazione Dati',
      icon: 'M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Esportazione Dati</h3>
          <p className="text-gray-600 text-sm">
            I pulsanti di esportazione si trovano nell&apos;header, accanto al titolo.
          </p>

          <ScreenCapture title="Pulsanti Export" color="green">
            <div className="flex gap-2">
              <div className="bg-green-600 text-white text-xs px-3 py-1.5 rounded-lg">Esporta CSV</div>
              <div className="bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-lg">Esporta Excel (con grafici)</div>
            </div>
          </ScreenCapture>

          <h4 className="font-semibold text-gray-700 mt-4">Esporta CSV</h4>
          <p className="text-sm text-gray-600">
            Genera un file <code>.csv</code> con separatore punto e virgola (;) e formato numerico italiano
            (virgola decimale). Contiene tutte le sezioni: parametri, riepilogo, piano di ammortamento,
            investimento alternativo e tassazione. Apribile con Excel, LibreOffice Calc, Google Sheets.
          </p>
          <div className="bg-gray-50 rounded-lg p-3 text-xs font-mono text-gray-600">
            PIANO DI AMMORTAMENTO<br />
            Mese;Rata;Capitale;Interessi;Debito Residuo;...<br />
            1;1013,37;413,37;600,00;159586,63;...
          </div>

          <h4 className="font-semibold text-gray-700 mt-6">Esporta Excel (con grafici)</h4>
          <p className="text-sm text-gray-600">
            Genera un file <code>.xlsx</code> completo con 5 fogli:
          </p>
          <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside ml-2">
            <li><strong>Riepilogo</strong> — Parametri e risultati principali in formato tabellare formattato</li>
            <li><strong>Piano Ammortamento</strong> — Tabella completa con filtri automatici, formattazione EUR</li>
            <li><strong>Investimento Alternativo</strong> — Tabella portafoglio con filtri</li>
            <li><strong>Tassazione</strong> — Dettaglio costi acquirente e IRPEF venditore</li>
            <li><strong>Grafici</strong> — Foglio con dati riassuntivi e <strong>3 grafici Excel nativi</strong>:
              <ul className="ml-4 mt-1 space-y-1 list-disc">
                <li>Composizione rata (istogramma impilato)</li>
                <li>Equity vs Investimento (grafico a linee)</li>
                <li>Rata nominale vs reale (grafico a linee)</li>
              </ul>
            </li>
          </ol>
          <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200 text-sm text-emerald-800">
            <strong>Nota:</strong> I grafici sono <em>nativi Excel</em> (non immagini), quindi puoi
            modificarli, ridimensionarli e personalizzarli direttamente in Excel/LibreOffice.
          </div>
        </div>
      ),
    },
    {
      id: 'formule',
      title: 'Formule Utilizzate',
      icon: 'M4.871 4A17.926 17.926 0 003 12c0 2.874.673 5.59 1.871 8m14.13 0a17.926 17.926 0 001.87-8c0-2.874-.673-5.59-1.87-8M9 9h1.246a1 1 0 01.961.725l1.586 5.55a1 1 0 00.961.725H15m-7 0h1.246a1 1 0 01.961.725l.158.55',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Formule Matematiche</h3>

          <div className="bg-gray-50 rounded-lg p-4 border space-y-4 text-sm">
            <div>
              <h4 className="font-semibold text-gray-700">Ammortamento Francese (rata costante)</h4>
              <div className="font-mono bg-white p-3 rounded border mt-2 text-xs">
                Rata = C × r / (1 - (1 + r)^(-n))
              </div>
              <p className="text-gray-500 mt-1">
                dove C = capitale finanziato, r = tasso periodico (annuo/frequenza), n = numero rate
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700">Ammortamento Italiano (capitale costante)</h4>
              <div className="font-mono bg-white p-3 rounded border mt-2 text-xs">
                Quota Capitale = C / n<br />
                Rata(k) = C/n + Debito_Residuo(k) × r
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700">Investimento Alternativo</h4>
              <div className="font-mono bg-white p-3 rounded border mt-2 text-xs">
                V(0) = Acconto × (1 + r_inv)<br />
                V(k) = (V(k-1) + Rata(k)) × (1 + r_inv)
              </div>
              <p className="text-gray-500 mt-1">
                dove r_inv = tasso di reinvestimento periodico
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700">Deflazione (valore reale)</h4>
              <div className="font-mono bg-white p-3 rounded border mt-2 text-xs">
                Valore_Reale(k) = Valore_Nominale(k) / (1 + inflazione_periodica)^k
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700">Rivalutazione Immobile</h4>
              <div className="font-mono bg-white p-3 rounded border mt-2 text-xs">
                Valore_Finale = Valore_Iniziale × (1 + rivalutazione_annua)^anni
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-700">IRPEF Marginale</h4>
              <div className="font-mono bg-white p-3 rounded border mt-2 text-xs">
                IRPEF_marginale = IRPEF(reddito + interessi) - IRPEF(reddito)
              </div>
              <p className="text-gray-500 mt-1">
                Calcolata come differenza tra l&apos;imposta totale con e senza gli interessi
              </p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white rounded-full p-4 shadow-xl hover:bg-blue-700 transition-all hover:scale-105"
        title="Apri Guida"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsOpen(false)} />

      {/* Panel */}
      <div className="relative ml-auto w-full max-w-2xl bg-white shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700">
          <h2 className="text-lg font-bold text-white">Guida al Simulatore</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white/80 hover:text-white p-1"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex border-b overflow-x-auto bg-gray-50">
          <div className="flex p-2 gap-1 min-w-0">
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  activeSection === s.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-200'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {sections.find(s => s.id === activeSection)?.content}
        </div>

        {/* Footer navigation */}
        <div className="p-4 border-t bg-gray-50 flex justify-between">
          <button
            onClick={() => {
              const idx = sections.findIndex(s => s.id === activeSection);
              if (idx > 0) setActiveSection(sections[idx - 1].id);
            }}
            disabled={activeSection === sections[0].id}
            className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-300 disabled:cursor-not-allowed"
          >
            &larr; Precedente
          </button>
          <span className="text-xs text-gray-400">
            {sections.findIndex(s => s.id === activeSection) + 1} / {sections.length}
          </span>
          <button
            onClick={() => {
              const idx = sections.findIndex(s => s.id === activeSection);
              if (idx < sections.length - 1) setActiveSection(sections[idx + 1].id);
            }}
            disabled={activeSection === sections[sections.length - 1].id}
            className="text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-300 disabled:cursor-not-allowed"
          >
            Successivo &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// Helper sub-components
// ============================================

function ParamHelp({ name, desc, example, tip }: { name: string; desc: React.ReactNode; example?: string; tip?: string }) {
  return (
    <div className="pl-4 border-l-2 border-gray-200">
      <dt className="font-semibold text-gray-800 text-sm">{name}</dt>
      <dd className="text-sm text-gray-600 mt-1">{desc}</dd>
      {example && (
        <dd className="text-xs text-gray-400 mt-1 italic">Esempio: {example}</dd>
      )}
      {tip && (
        <dd className="text-xs text-blue-600 mt-1 bg-blue-50 rounded px-2 py-1 inline-block">
          Suggerimento: {tip}
        </dd>
      )}
    </div>
  );
}

function ScreenCapture({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const colorMap: Record<string, string> = {
    blue: 'border-blue-300 bg-blue-50',
    green: 'border-green-300 bg-green-50',
    emerald: 'border-emerald-300 bg-emerald-50',
    purple: 'border-purple-300 bg-purple-50',
    orange: 'border-orange-300 bg-orange-50',
    indigo: 'border-indigo-300 bg-indigo-50',
    teal: 'border-teal-300 bg-teal-50',
  };
  const titleColorMap: Record<string, string> = {
    blue: 'bg-blue-200 text-blue-800',
    green: 'bg-green-200 text-green-800',
    emerald: 'bg-emerald-200 text-emerald-800',
    purple: 'bg-purple-200 text-purple-800',
    orange: 'bg-orange-200 text-orange-800',
    indigo: 'bg-indigo-200 text-indigo-800',
    teal: 'bg-teal-200 text-teal-800',
  };

  return (
    <div className={`rounded-lg border-2 ${colorMap[color] || colorMap.blue} overflow-hidden`}>
      <div className={`px-3 py-1.5 ${titleColorMap[color] || titleColorMap.blue} text-xs font-semibold flex items-center gap-2`}>
        <div className="flex gap-1">
          <span className="w-2 h-2 rounded-full bg-red-400" />
          <span className="w-2 h-2 rounded-full bg-yellow-400" />
          <span className="w-2 h-2 rounded-full bg-green-400" />
        </div>
        {title}
      </div>
      <div className="p-3">
        {children}
      </div>
    </div>
  );
}
