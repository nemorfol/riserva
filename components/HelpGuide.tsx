'use client';

import { useState } from 'react';

interface HelpSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

export default function HelpGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('intro');

  const sections: HelpSection[] = [
    {
      id: 'intro',
      title: 'Introduzione',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Benvenuto nel Simulatore</h3>
          <p className="text-gray-600 leading-relaxed">
            Questo simulatore analizza la <strong>vendita immobiliare con riserva della proprietà</strong>
            (art. 1523-1526 c.c.) confrontandola con la vendita immediata. Il layout è organizzato come
            una dashboard con tre aree principali.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Come usare il simulatore</h4>
            <ol className="text-blue-700 text-sm space-y-1 list-decimal list-inside">
              <li>Regola i <em>parametri della vendita</em> con gli slider nella colonna sinistra</li>
              <li>Leggi i risultati nelle card <em>Incasso Riserva</em> e <em>Vendita Immediata</em></li>
              <li>Controlla il <em>verdetto</em> (banner verde/arancione) con il break-even</li>
              <li>Analizza il <em>grafico di proiezione</em> e la <em>tabella flussi annuali</em></li>
              <li>Approfondisci con le tab: Grafici, Piano Ammortamento, Investimento Alt., Tassazione</li>
              <li>Esporta in CSV o Excel con i pulsanti in alto a destra</li>
            </ol>
          </div>
        </div>
      ),
    },
    {
      id: 'dashboard',
      title: 'Dashboard',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Layout Dashboard (3 Colonne)</h3>

          <SectionBlock title="Colonna 1: I Dati della Vendita" color="blue">
            <p>Contiene tutti gli slider per configurare l&apos;operazione:</p>
            <ParamList items={[
              ['Valore Immobile', 'Prezzo di vendita concordato (30k - 2M €)'],
              ['Anticipo (Caparra)', 'Importo versato subito, con percentuale calcolata automaticamente'],
              ['Durata Pagamento', 'Numero di anni (1-30), convertito automaticamente in rate'],
              ['Tasso Applicato', 'Tasso annuo sugli interessi (0-15%)'],
              ['Frequenza/Metodo', 'Mensile/Trimestrale/Semestrale/Annuale + Francese/Italiano'],
            ]} />
          </SectionBlock>

          <SectionBlock title="Colonna 2: Il tuo Incasso (Riserva)" color="green">
            <p>Mostra i risultati della vendita con riserva:</p>
            <ParamList items={[
              ['Rata Mensile', 'L\'importo di ogni singola rata (grande, in evidenza)'],
              ['Capitale Finanziato', 'Valore immobile meno acconto'],
              ['Interessi Netti Totali', 'Somma di tutti gli interessi incassati nel periodo'],
              ['Tasso Effettivo', 'Rapporto interessi totali / capitale finanziato'],
              ['Capitale Finale', 'Valore del patrimonio reinvestendo acconto + rate al tasso reinvestimento'],
            ]} />
          </SectionBlock>

          <SectionBlock title="Colonna 3: Vendita Immediata" color="gray">
            <p>L&apos;alternativa: vendere subito e investire il ricavato:</p>
            <ParamList items={[
              ['Incasso Oggi', 'L\'intero valore dell\'immobile ricevuto subito'],
              ['Rendimento totale', 'Guadagno dall\'investimento lump-sum nel periodo'],
              ['Capitale Finale', 'Valore del patrimonio investendo tutto subito al tasso reinvestimento'],
            ]} />
          </SectionBlock>
        </div>
      ),
    },
    {
      id: 'verdetto',
      title: 'Verdetto e Grafici',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Verdetto e Proiezione</h3>

          <SectionBlock title="Banner Verdetto" color="green">
            <p>Il banner verde/arancione mostra immediatamente quale opzione conviene al venditore:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li><strong>Verde</strong>: la riserva di proprietà genera più patrimonio</li>
              <li><strong>Arancione</strong>: la vendita immediata + investimento è più conveniente</li>
              <li><strong>Vantaggio finale</strong>: la differenza in Euro tra le due opzioni</li>
              <li><strong>Break-even</strong>: l&apos;anno in cui la riserva supera la vendita immediata</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Grafico Proiezione del Capitale" color="blue">
            <p>Mostra l&apos;evoluzione nel tempo dei due scenari del venditore:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li><strong>Linea blu</strong>: Riserva - acconto + rate reinvestite (PAC)</li>
              <li><strong>Linea grigia</strong>: Vendita immediata - lump-sum investito</li>
              <li><strong>Punto giallo</strong>: il break-even (se raggiunto)</li>
            </ul>
            <p className="text-xs text-gray-400 mt-2">
              La riserva parte da un capitale inferiore (solo acconto) ma cresce più rapidamente
              grazie agli interessi incassati. Se il tasso del prestito è abbastanza alto rispetto
              al tasso di reinvestimento, la riserva supera la vendita immediata.
            </p>
          </SectionBlock>

          <SectionBlock title="Tabella Flussi Annuali" color="amber">
            <p>Dettaglio anno per anno:</p>
            <ParamList items={[
              ['Debito Residuo', 'Quanto deve ancora pagare l\'acquirente'],
              ['Interessi Maturati', 'Interessi incassati dal venditore nell\'anno'],
              ['Incasso Netto', 'Totale rate incassate nell\'anno'],
              ['Cap. V. Immediata', 'Patrimonio del venditore se avesse venduto subito'],
              ['Cap. Riserva', 'Patrimonio del venditore con la riserva (reinvestendo)'],
            ]} />
          </SectionBlock>
        </div>
      ),
    },
    {
      id: 'tasse',
      title: 'Tasse e Mercato',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Parametri Tasse e Mercato</h3>
          <p className="text-gray-600 text-sm">
            La sezione &quot;Tasse e Mercato&quot; nella parte inferiore sinistra del dashboard
            contiene slider per i parametri economici e fiscali.
          </p>
          <ParamList items={[
            ['Tassazione IRPEF', 'Reddito annuo lordo del venditore per calcolare l\'aliquota marginale sugli interessi. Scaglioni 2024-2025: 23% (fino a 28k), 35% (28-50k), 43% (oltre 50k)'],
            ['Rend. Vendita Immediata', 'Il tasso a cui il venditore investirebbe se vendesse subito. Usato per calcolare il lump-sum alternativo'],
            ['Rivalutazione Immobile', 'Crescita annua del valore dell\'immobile. Influenza il confronto acquirente'],
            ['Inflazione Media Attesa', 'Per calcolare i valori reali (potere d\'acquisto). Attivare "Mostra Potere d\'Acquisto" nell\'header'],
            ['Prima/Seconda Casa', 'Influisce sulle imposte: registro al 2% (prima) o 9% (seconda)'],
          ]} />
        </div>
      ),
    },
    {
      id: 'tabs',
      title: 'Tab Dettagliate',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Tab di Approfondimento</h3>
          <p className="text-gray-600 text-sm">Sotto il dashboard ci sono 4 tab per analisi dettagliate.</p>

          <SectionBlock title="Grafici" color="blue">
            <p>4 grafici interattivi (hover per tooltip):</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li>Composizione rata (area impilata: capitale vs interessi)</li>
              <li>Evoluzione debito residuo</li>
              <li>Confronto immobile vs investimento alternativo</li>
              <li>Valori reali vs nominali (rata e portafoglio)</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Piano Ammortamento" color="green">
            <p>Tabella completa rata per rata. Toggle Acquirente/Venditore:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li><strong>Acquirente</strong>: rata, capitale, interessi, debito residuo, cumulati</li>
              <li><strong>Venditore</strong>: incasso lordo, IRPEF periodo, incasso netto, cumulativi</li>
              <li>Toggle <strong>Mese/Annuale</strong> per aggregazione</li>
              <li>Pulsante per espandere tutte le righe</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Investimento Alt." color="purple">
            <p>Confronto dettagliato con toggle Acquirente/Venditore:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li><strong>Acquirente</strong>: PAC (stessi flussi delle rate) vs immobile rivalutato</li>
              <li><strong>Venditore</strong>: Riserva reinvestita (PAC) vs vendita immediata (lump-sum)</li>
              <li>Tabella periodo per periodo con rendimento % e differenza</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Tassazione" color="orange">
            <p>Dettaglio completo costi fiscali:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li>Costi acquirente: registro, catastale, ipotecaria, notaio</li>
              <li>IRPEF venditore: scaglioni marginali sugli interessi</li>
            </ul>
          </SectionBlock>
        </div>
      ),
    },
    {
      id: 'export',
      title: 'Export',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Esportazione Dati</h3>

          <SectionBlock title="CSV" color="green">
            <p>File con separatore <code>;</code> e formato numerico italiano. Contiene:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li>Parametri simulazione</li>
              <li>Riepilogo venditore (riserva vs vendita immediata)</li>
              <li>Riepilogo acquirente (PAC vs immobile)</li>
              <li>Dettaglio flussi annuali</li>
              <li>Piano ammortamento completo</li>
              <li>Investimento alternativo periodo per periodo</li>
              <li>Tassazione e costi</li>
            </ul>
          </SectionBlock>

          <SectionBlock title="Excel (con grafici)" color="emerald">
            <p>File <code>.xlsx</code> con 6 fogli formattati:</p>
            <ol className="text-sm space-y-1 list-decimal list-inside">
              <li><strong>Riepilogo</strong> — Parametri + risultati + confronti</li>
              <li><strong>Confronto Venditore</strong> — Flussi annuali, riserva vs immediata</li>
              <li><strong>Piano Ammortamento</strong> — Tabella con filtri automatici</li>
              <li><strong>Investimento Alternativo</strong> — PAC acquirente</li>
              <li><strong>Tassazione</strong> — Costi acquirente + IRPEF venditore</li>
              <li><strong>Grafici</strong> — 3 grafici Excel nativi (non immagini)</li>
            </ol>
          </SectionBlock>

          <SectionBlock title="Salva/Carica" color="blue">
            <p>Pulsante nell&apos;header per gestire simulazioni:</p>
            <ul className="text-sm space-y-1 list-disc list-inside">
              <li><strong>Salva</strong>: memorizza i parametri nel browser (localStorage)</li>
              <li><strong>Carica</strong>: ripristina una simulazione salvata</li>
              <li><strong>Esporta/Importa JSON</strong>: file condivisibile con altri utenti</li>
            </ul>
          </SectionBlock>
        </div>
      ),
    },
    {
      id: 'formule',
      title: 'Formule',
      content: (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-800">Formule Matematiche</h3>
          <div className="space-y-4 text-sm">
            <FormulaBlock
              title="Ammortamento Francese (rata costante)"
              formula="Rata = C × r / (1 - (1 + r)^(-n))"
              note="C = capitale, r = tasso periodico, n = numero rate"
            />
            <FormulaBlock
              title="Ammortamento Italiano (capitale costante)"
              formula="Rata(k) = C/n + Debito_Residuo(k) × r"
              note="Quota capitale fissa = C/n, interessi decrescenti"
            />
            <FormulaBlock
              title="Venditore - Riserva Reinvestita (PAC)"
              formula="V(0) = Acconto × (1+r); V(k) = (V(k-1) + Rata(k)) × (1+r)"
              note="r = tasso reinvestimento periodico"
            />
            <FormulaBlock
              title="Venditore - Vendita Immediata (Lump-sum)"
              formula="V(n) = Prezzo × (1 + r)^n"
              note="Investimento dell'intero ricavato al tasso reinvestimento"
            />
            <FormulaBlock
              title="Acquirente - PAC Alternativo"
              formula="Stessa formula della riserva reinvestita"
              note="L'acquirente versa gli stessi importi (acconto + rate) in un portafoglio"
            />
            <FormulaBlock
              title="Break-even"
              formula="Anno in cui Cap.Riserva >= Cap.Immediata"
              note="Calcolato con interpolazione lineare tra gli anni"
            />
            <FormulaBlock
              title="Deflazione (valore reale)"
              formula="Valore_Reale(k) = Valore_Nominale(k) / (1 + inflazione)^k"
              note="Per calcolo potere d'acquisto effettivo"
            />
            <FormulaBlock
              title="IRPEF Marginale"
              formula="IRPEF_marg = IRPEF(reddito + interessi) - IRPEF(reddito)"
              note="Scaglioni 2024-2025: 23% / 35% / 43%"
            />
          </div>
        </div>
      ),
    },
  ];

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-blue-600 text-white rounded-full p-3.5 shadow-lg hover:bg-blue-700 transition-all hover:scale-105"
        title="Apri Guida"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/40" onClick={() => setIsOpen(false)} />
      <div className="relative ml-auto w-full max-w-xl bg-white shadow-2xl flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-blue-600">
          <h2 className="text-lg font-bold text-white">Guida al Simulatore</h2>
          <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <div className="flex border-b overflow-x-auto bg-gray-50 p-2 gap-1">
          {sections.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeSection === s.id ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {sections.find(s => s.id === activeSection)?.content}
        </div>

        {/* Footer */}
        <div className="p-3 border-t bg-gray-50 flex justify-between text-xs">
          <button
            onClick={() => { const i = sections.findIndex(s => s.id === activeSection); if (i > 0) setActiveSection(sections[i-1].id); }}
            disabled={activeSection === sections[0].id}
            className="text-blue-600 disabled:text-gray-300"
          >&larr; Precedente</button>
          <span className="text-gray-400">{sections.findIndex(s => s.id === activeSection) + 1}/{sections.length}</span>
          <button
            onClick={() => { const i = sections.findIndex(s => s.id === activeSection); if (i < sections.length-1) setActiveSection(sections[i+1].id); }}
            disabled={activeSection === sections[sections.length-1].id}
            className="text-blue-600 disabled:text-gray-300"
          >Successivo &rarr;</button>
        </div>
      </div>
    </div>
  );
}

function SectionBlock({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  const colors: Record<string, string> = {
    blue: 'border-blue-200 bg-blue-50', green: 'border-green-200 bg-green-50',
    emerald: 'border-emerald-200 bg-emerald-50', purple: 'border-purple-200 bg-purple-50',
    orange: 'border-orange-200 bg-orange-50', amber: 'border-amber-200 bg-amber-50',
    gray: 'border-gray-200 bg-gray-50',
  };
  return (
    <div className={`rounded-lg border p-4 ${colors[color] || colors.blue}`}>
      <h4 className="font-semibold text-gray-800 mb-2">{title}</h4>
      <div className="text-sm text-gray-600 space-y-2">{children}</div>
    </div>
  );
}

function ParamList({ items }: { items: [string, string][] }) {
  return (
    <dl className="space-y-2 mt-2">
      {items.map(([name, desc]) => (
        <div key={name} className="pl-3 border-l-2 border-gray-200">
          <dt className="font-semibold text-gray-700 text-sm">{name}</dt>
          <dd className="text-xs text-gray-500">{desc}</dd>
        </div>
      ))}
    </dl>
  );
}

function FormulaBlock({ title, formula, note }: { title: string; formula: string; note: string }) {
  return (
    <div>
      <h4 className="font-semibold text-gray-700">{title}</h4>
      <div className="font-mono bg-gray-50 p-2 rounded border mt-1 text-xs">{formula}</div>
      <p className="text-xs text-gray-400 mt-1">{note}</p>
    </div>
  );
}
