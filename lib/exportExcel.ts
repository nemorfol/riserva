import ExcelJS from 'exceljs';
import { AmortizationRow, InvestmentRow, TaxBreakdown, SimulationSummary, InputParams } from './types';
import { getPeriodicLabel, getPeriodsPerYear } from './amortization';

export async function exportExcel(
  params: InputParams,
  schedule: AmortizationRow[],
  investment: InvestmentRow[],
  taxes: TaxBreakdown,
  summary: SimulationSummary
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Simulatore Riserva Proprietà';
  wb.created = new Date();

  const periodLabel = getPeriodicLabel(params.paymentFrequency);

  // ----- SHEET 1: Riepilogo -----
  const wsRiepilogo = wb.addWorksheet('Riepilogo', { properties: { tabColor: { argb: '3B82F6' } } });
  addSummarySheet(wsRiepilogo, params, summary, taxes);

  // ----- SHEET 2: Confronto Venditore -----
  const wsConfronto = wb.addWorksheet('Confronto Venditore', { properties: { tabColor: { argb: 'F59E0B' } } });
  addSellerComparisonSheet(wsConfronto, params, summary, schedule);

  // ----- SHEET 3: Piano Ammortamento -----
  const wsAmm = wb.addWorksheet('Piano Ammortamento', { properties: { tabColor: { argb: '10B981' } } });
  addAmortizationSheet(wsAmm, schedule, periodLabel);

  // ----- SHEET 4: Investimento Alternativo -----
  const wsInv = wb.addWorksheet('Investimento Alternativo', { properties: { tabColor: { argb: '8B5CF6' } } });
  addInvestmentSheet(wsInv, investment, periodLabel);

  // ----- SHEET 5: Tassazione -----
  const wsTax = wb.addWorksheet('Tassazione', { properties: { tabColor: { argb: 'F97316' } } });
  addTaxSheet(wsTax, taxes, summary);

  // ----- SHEET 6: Grafici (dati + chart nativi) -----
  const wsCharts = wb.addWorksheet('Grafici', { properties: { tabColor: { argb: 'EC4899' } } });
  addChartsSheet(wsCharts, schedule, investment, params);

  // Generate buffer and inject native Excel charts
  const buffer = await wb.xlsx.writeBuffer();
  const chartBuffer = await injectExcelCharts(buffer as ArrayBuffer, schedule, investment, params);

  const blob = new Blob([chartBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  downloadBlob(blob, 'simulazione_riserva_proprieta.xlsx');
}

// ============================================
// Sheet builders
// ============================================

const headerStyle: Partial<ExcelJS.Style> = {
  font: { bold: true, color: { argb: 'FFFFFF' }, size: 11 },
  fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: '3B82F6' } },
  alignment: { horizontal: 'center', vertical: 'middle' },
  border: {
    bottom: { style: 'thin', color: { argb: '2563EB' } },
  },
};

const euroFmt = '#.##0,00 €';
const pctFmt = '0,00%';

function styleHeader(row: ExcelJS.Row, color = '3B82F6') {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = { bottom: { style: 'thin', color: { argb: '000000' } } };
  });
  row.height = 22;
}

function addSummarySheet(ws: ExcelJS.Worksheet, params: InputParams, summary: SimulationSummary, taxes: TaxBreakdown) {
  ws.columns = [
    { width: 35 },
    { width: 22 },
    { width: 8 },
    { width: 35 },
    { width: 22 },
  ];

  // Title
  ws.mergeCells('A1:E1');
  const titleCell = ws.getCell('A1');
  titleCell.value = 'SIMULATORE VENDITA CON RISERVA DI PROPRIETÀ';
  titleCell.font = { bold: true, size: 16, color: { argb: '1E3A5F' } };
  titleCell.alignment = { horizontal: 'center' };

  ws.addRow([]);

  // Parametri
  const paramHeader = ws.addRow(['PARAMETRI', '', '', 'RISULTATI', '']);
  styleHeader(paramHeader, '1E40AF');

  const paramData: [string, number | string, string, string, number | string][] = [
    ['Valore Immobile', params.propertyValue, '', 'Rata Periodica', summary.monthlyPayment],
    ['Acconto', params.downPayment, '', 'Totale Pagato', summary.totalPaid],
    ['Importo Finanziato', params.propertyValue - params.downPayment, '', 'Totale Interessi', summary.totalInterest],
    ['Tasso Annuo', `${params.annualRate}%`, '', 'Tasso Effettivo', `${summary.effectiveRate.toFixed(1)}%`],
    ['Numero Rate', params.installments, '', '', ''],
    ['Metodo', params.amortizationMethod === 'french' ? 'Francese' : 'Italiano', '', 'CONFRONTO VENDITORE', ''],
    ['Tasso Reinvestimento', `${params.reinvestmentRate}%`, '', 'Capitale Riserva Reinvestita', summary.sellerRiservaReinvested],
    ['Tasso Inflazione', `${params.inflationRate}%`, '', 'Capitale Vendita Immediata', summary.sellerLumpSum],
    ['Rivalutazione Immobile', `${params.annualPropertyAppreciation}%`, '', 'Vantaggio Riserva', summary.sellerRiservaReinvested - summary.sellerLumpSum],
    ['Reddito Annuo', params.annualIncome, '', 'Conviene', summary.sellerRiservaReinvested > summary.sellerLumpSum ? 'RISERVA' : 'VENDITA IMMEDIATA'],
    ['', '', '', '', ''],
    ['', '', '', 'CONFRONTO ACQUIRENTE', ''],
    ['', '', '', 'Investimento Alt. (PAC)', summary.finalInvestmentValue],
    ['', '', '', 'Valore Immobile Finale', summary.propertyFinalValue],
    ['', '', '', 'Costo Opportunità', summary.opportunityCost],
    ['', '', '', 'Costi Acquirente', taxes.totalBuyerCosts],
  ];

  for (const row of paramData) {
    const r = ws.addRow(row);
    r.getCell(1).font = { bold: true, size: 10 };
    r.getCell(4).font = { bold: true, size: 10 };
    if (typeof row[1] === 'number') r.getCell(2).numFmt = euroFmt;
    if (typeof row[4] === 'number') r.getCell(5).numFmt = euroFmt;
  }
}

function addSellerComparisonSheet(ws: ExcelJS.Worksheet, params: InputParams, summary: SimulationSummary, schedule: AmortizationRow[]) {
  const periodsPerYear = getPeriodsPerYear(params.paymentFrequency);
  const totalYears = params.installments / periodsPerYear;
  const rInv = params.reinvestmentRate / 100 / periodsPerYear;

  ws.columns = [
    { width: 8 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 18 },
  ];

  // Titolo
  ws.mergeCells('A1:F1');
  const t = ws.getCell('A1');
  t.value = 'CONFRONTO VENDITORE: RISERVA vs VENDITA IMMEDIATA';
  t.font = { bold: true, size: 14, color: { argb: '92400E' } };
  t.alignment = { horizontal: 'center' };

  ws.addRow([]);

  // Riepilogo
  const vantaggio = summary.sellerRiservaReinvested - summary.sellerLumpSum;
  const rows: [string, number | string][] = [
    ['Capitale Riserva (reinvestita)', summary.sellerRiservaReinvested],
    ['Capitale Vendita Immediata (lump-sum)', summary.sellerLumpSum],
    ['Vantaggio Riserva', vantaggio],
    ['Conviene', vantaggio > 0 ? 'RISERVA DI PROPRIETÀ' : 'VENDITA IMMEDIATA'],
  ];
  for (const [label, val] of rows) {
    const r = ws.addRow([label, val]);
    r.getCell(1).font = { bold: true, size: 10 };
    if (typeof val === 'number') r.getCell(2).numFmt = euroFmt;
    if (label === 'Conviene') {
      r.getCell(2).font = { bold: true, color: { argb: vantaggio > 0 ? '065F46' : 'B91C1C' } };
    }
  }

  ws.addRow([]);
  ws.addRow([]);

  // Dettaglio flussi annuali
  const header = ws.addRow(['Anno', 'Debito Residuo', 'Interessi Anno', 'Incasso Netto', 'Cap. V. Immediata', 'Cap. Riserva']);
  styleHeader(header, 'D97706');

  let riservaCapital = params.downPayment;
  let immediataCapital = params.propertyValue;

  for (let year = 1; year <= totalYears; year++) {
    const startIdx = (year - 1) * periodsPerYear;
    const endIdx = Math.min(year * periodsPerYear, schedule.length);
    let interessiAnno = 0;
    let incassoAnno = 0;
    for (let i = startIdx; i < endIdx; i++) {
      interessiAnno += schedule[i].interest;
      incassoAnno += schedule[i].payment;
      riservaCapital = (riservaCapital + schedule[i].payment) * (1 + rInv);
      immediataCapital *= (1 + rInv);
    }
    const debitoRes = endIdx > 0 && endIdx <= schedule.length ? schedule[endIdx - 1].remainingBalance : 0;
    const r = ws.addRow([year, debitoRes, Math.round(interessiAnno), Math.round(incassoAnno), Math.round(immediataCapital), Math.round(riservaCapital)]);
    for (let c = 2; c <= 6; c++) r.getCell(c).numFmt = euroFmt;
  }

  ws.autoFilter = { from: `A${header.number}`, to: `F${header.number}` };
}

function addAmortizationSheet(ws: ExcelJS.Worksheet, schedule: AmortizationRow[], periodLabel: string): number {
  ws.columns = [
    { header: periodLabel, key: 'period', width: 10 },
    { header: 'Rata', key: 'payment', width: 16 },
    { header: 'Capitale', key: 'principal', width: 16 },
    { header: 'Interessi', key: 'interest', width: 16 },
    { header: 'Debito Residuo', key: 'remainingBalance', width: 18 },
    { header: 'Tot. Pagato', key: 'totalPaidSoFar', width: 18 },
    { header: 'Tot. Interessi', key: 'totalInterestSoFar', width: 18 },
    { header: 'Rata Reale', key: 'realPayment', width: 16 },
    { header: 'Debito Reale', key: 'realRemainingBalance', width: 16 },
  ];

  styleHeader(ws.getRow(1), '059669');

  for (const row of schedule) {
    const r = ws.addRow([
      row.period, row.payment, row.principal, row.interest,
      row.remainingBalance, row.totalPaidSoFar, row.totalInterestSoFar,
      row.realPayment, row.realRemainingBalance,
    ]);
    for (let c = 2; c <= 9; c++) {
      r.getCell(c).numFmt = euroFmt;
    }
  }

  // Totale
  if (schedule.length > 0) {
    const last = schedule[schedule.length - 1];
    const totRow = ws.addRow([
      'TOTALE', last.totalPaidSoFar, last.totalPrincipalSoFar, last.totalInterestSoFar,
      '', '', '', '', ''
    ]);
    styleHeader(totRow, '065F46');
    for (let c = 2; c <= 4; c++) totRow.getCell(c).numFmt = euroFmt;
  }

  ws.autoFilter = { from: 'A1', to: 'I1' };
  return schedule.length;
}

function addInvestmentSheet(ws: ExcelJS.Worksheet, investment: InvestmentRow[], periodLabel: string): number {
  ws.columns = [
    { header: periodLabel, key: 'period', width: 10 },
    { header: 'Versamento', key: 'contribution', width: 16 },
    { header: 'Tot. Versato', key: 'totalContributed', width: 18 },
    { header: 'Val. Portafoglio', key: 'portfolioValue', width: 18 },
    { header: 'Rendimento', key: 'gains', width: 16 },
    { header: 'Val. Reale', key: 'realPortfolioValue', width: 18 },
  ];

  styleHeader(ws.getRow(1), '7C3AED');

  for (const row of investment) {
    const r = ws.addRow([
      row.period, row.contribution, row.totalContributed,
      row.portfolioValue, row.gains, row.realPortfolioValue,
    ]);
    for (let c = 2; c <= 6; c++) r.getCell(c).numFmt = euroFmt;
  }

  ws.autoFilter = { from: 'A1', to: 'F1' };
  return investment.length;
}

function addTaxSheet(ws: ExcelJS.Worksheet, taxes: TaxBreakdown, summary: SimulationSummary) {
  ws.columns = [{ width: 35 }, { width: 20 }, { width: 8 }, { width: 25 }, { width: 15 }, { width: 18 }, { width: 18 }];

  ws.mergeCells('A1:B1');
  const t1 = ws.getCell('A1');
  t1.value = 'COSTI ACQUIRENTE';
  t1.font = { bold: true, size: 13, color: { argb: '1E3A5F' } };

  const buyerRows: [string, number][] = [
    ['Imposta di Registro', taxes.registrationTax],
    ['Imposta Catastale', taxes.cadastralTax],
    ['Imposta Ipotecaria', taxes.mortgageTax],
    ['Spese Notarili (stima)', taxes.notaryFees],
    ['TOTALE COSTI ACQUIRENTE', taxes.totalBuyerCosts],
  ];
  for (const [label, val] of buyerRows) {
    const r = ws.addRow([label, val]);
    r.getCell(2).numFmt = euroFmt;
    if (label.startsWith('TOTALE')) {
      r.getCell(1).font = { bold: true };
      r.getCell(2).font = { bold: true };
      r.getCell(2).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'DBEAFE' } };
    }
  }

  ws.addRow([]);
  ws.addRow([]);

  ws.mergeCells(`A${ws.rowCount + 1}:B${ws.rowCount + 1}`);
  const t2 = ws.getCell(`A${ws.rowCount}`);
  t2.value = 'IRPEF VENDITORE SUGLI INTERESSI';
  t2.font = { bold: true, size: 13, color: { argb: '92400E' } };

  const irpefHeader = ws.addRow(['Scaglione', 'Aliquota', '', 'Imponibile', '', 'Imposta', '']);
  styleHeader(irpefHeader, 'EA580C');

  for (const d of taxes.irpefDetails) {
    const r = ws.addRow([d.bracket, d.rate / 100, '', d.taxableInBracket, '', d.tax, '']);
    r.getCell(2).numFmt = pctFmt;
    r.getCell(4).numFmt = euroFmt;
    r.getCell(6).numFmt = euroFmt;
  }

  const totIrpef = ws.addRow(['TOTALE IRPEF', '', '', '', '', taxes.irpefOnInterest, '']);
  totIrpef.getCell(1).font = { bold: true };
  totIrpef.getCell(6).font = { bold: true };
  totIrpef.getCell(6).numFmt = euroFmt;
  totIrpef.getCell(6).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FED7AA' } };
}

function addChartsSheet(ws: ExcelJS.Worksheet, schedule: AmortizationRow[], investment: InvestmentRow[], params: InputParams) {
  // This sheet provides the data source for the injected charts
  // Sampling for chart data (max 60 points)
  const step = Math.max(1, Math.ceil(schedule.length / 60));
  const sampled = schedule.filter((_, i) => i % step === 0 || i === schedule.length - 1);
  const sampledInv = investment.filter((_, i) => i % step === 0 || i === investment.length - 1);

  const periodsPerYear = schedule.length > 0 ? Math.round(schedule.length / (schedule.length / 12)) : 12;

  ws.columns = [
    { header: 'Periodo', key: 'periodo', width: 10 },
    { header: 'Capitale', key: 'capitale', width: 14 },
    { header: 'Interessi', key: 'interessi', width: 14 },
    { header: 'Debito Residuo', key: 'debito', width: 16 },
    { header: 'Valore Immobile', key: 'valImm', width: 16 },
    { header: 'Portafoglio Inv.', key: 'portafoglio', width: 16 },
    { header: 'Rata Nominale', key: 'rataNom', width: 14 },
    { header: 'Rata Reale', key: 'rataReale', width: 14 },
  ];

  styleHeader(ws.getRow(1), 'BE185D');

  for (let i = 0; i < sampled.length; i++) {
    const s = sampled[i];
    const inv = sampledInv[i];
    const propVal = params.propertyValue * Math.pow(1 + params.annualPropertyAppreciation / 100 / 12, s.period);
    ws.addRow([
      s.period, s.principal, s.interest, s.remainingBalance,
      Math.round(propVal), inv?.portfolioValue ?? 0, s.payment, s.realPayment,
    ]);
  }
}

// ============================================
// Native Excel chart injection via OOXML
// ============================================

async function injectExcelCharts(
  buffer: ArrayBuffer,
  schedule: AmortizationRow[],
  investment: InvestmentRow[],
  params: InputParams
): Promise<ArrayBuffer> {
  // Dynamically import JSZip
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(buffer);

  const step = Math.max(1, Math.ceil(schedule.length / 60));
  const dataCount = schedule.filter((_, i) => i % step === 0 || i === schedule.length - 1).length;
  const sheetName = 'Grafici';
  const sheetIndex = 6; // 6th sheet (after adding Confronto Venditore)

  // Add 3 charts
  const charts = [
    {
      id: 1,
      title: 'Composizione della Rata',
      type: 'bar' as const,
      series: [
        { name: 'Capitale', col: 'B', color: '10B981' },
        { name: 'Interessi', col: 'C', color: 'F97316' },
      ],
      catCol: 'A',
    },
    {
      id: 2,
      title: 'Immobile vs Investimento Diretto',
      type: 'line' as const,
      series: [
        { name: 'Valore Immobile', col: 'E', color: '059669' },
        { name: 'Portafoglio Investimento', col: 'F', color: '8B5CF6' },
      ],
      catCol: 'A',
    },
    {
      id: 3,
      title: 'Rata Nominale vs Reale',
      type: 'line' as const,
      series: [
        { name: 'Rata Nominale', col: 'G', color: '6366F1' },
        { name: 'Rata Reale', col: 'H', color: '06B6D4' },
      ],
      catCol: 'A',
    },
  ];

  // Update [Content_Types].xml
  const contentTypesXml = await zip.file('[Content_Types].xml')!.async('string');
  let newContentTypes = contentTypesXml.replace('</Types>', charts.map(c =>
    `<Override PartName="/xl/charts/chart${c.id}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`
  ).join('') +
    `<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>` +
    '</Types>');
  zip.file('[Content_Types].xml', newContentTypes);

  // Create chart XML files
  for (const chart of charts) {
    const chartXml = generateChartXml(chart, sheetName, dataCount);
    zip.file(`xl/charts/chart${chart.id}.xml`, chartXml);
  }

  // Create drawing XML
  const drawingXml = generateDrawingXml(charts);
  zip.file('xl/drawings/drawing1.xml', drawingXml);

  // Create drawing rels
  const drawingRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
${charts.map(c => `  <Relationship Id="rId${c.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${c.id}.xml"/>`).join('\n')}
</Relationships>`;
  zip.file('xl/drawings/_rels/drawing1.xml.rels', drawingRels);

  // Find the sheet file for "Grafici" (sheet5) and add drawing relationship
  const sheet5Path = `xl/worksheets/sheet${sheetIndex}.xml`;
  const sheet5Xml = await zip.file(sheet5Path)?.async('string');
  if (sheet5Xml) {
    // Add drawing element to the sheet
    const updatedSheet = sheet5Xml.replace('</worksheet>',
      '<drawing r:id="rId_drawing1"/></worksheet>');
    zip.file(sheet5Path, updatedSheet);

    // Create/update sheet rels
    const sheetRelsPath = `xl/worksheets/_rels/sheet${sheetIndex}.xml.rels`;
    const existingRels = await zip.file(sheetRelsPath)?.async('string');
    if (existingRels) {
      const updatedRels = existingRels.replace('</Relationships>',
        `  <Relationship Id="rId_drawing1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>
</Relationships>`);
      zip.file(sheetRelsPath, updatedRels);
    } else {
      zip.file(sheetRelsPath, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId_drawing1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>
</Relationships>`);
    }
  }

  return await zip.generateAsync({ type: 'arraybuffer' });
}

function generateChartXml(
  chart: { id: number; title: string; type: 'bar' | 'line'; series: { name: string; col: string; color: string }[]; catCol: string },
  sheetName: string,
  dataCount: number
): string {
  const startRow = 2;
  const endRow = startRow + dataCount - 1;
  const ns = 'http://schemas.openxmlformats.org/drawingml/2006/chart';
  const nsa = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  const nsr = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

  const catRef = `'${sheetName}'!$${chart.catCol}$${startRow}:$${chart.catCol}$${endRow}`;

  const seriesXml = chart.series.map((s, idx) => {
    const valRef = `'${sheetName}'!$${s.col}$${startRow}:$${s.col}$${endRow}`;
    return `
        <c:ser>
          <c:idx val="${idx}"/>
          <c:order val="${idx}"/>
          <c:tx><c:strRef><c:f>'${sheetName}'!$${s.col}$1</c:f></c:strRef></c:tx>
          <c:spPr>
            <a:solidFill><a:srgbClr val="${s.color}"/></a:solidFill>
            ${chart.type === 'line' ? `<a:ln w="25400"><a:solidFill><a:srgbClr val="${s.color}"/></a:solidFill></a:ln>` : ''}
          </c:spPr>
          ${chart.type === 'line' ? '<c:marker><c:symbol val="none"/></c:marker>' : ''}
          <c:cat><c:numRef><c:f>${catRef}</c:f></c:numRef></c:cat>
          <c:val><c:numRef><c:f>${valRef}</c:f><c:numCache><c:formatCode>#,##0.00</c:formatCode></c:numCache></c:numRef></c:val>
        </c:ser>`;
  }).join('');

  const plotContent = chart.type === 'bar'
    ? `<c:barChart>
        <c:barDir val="col"/>
        <c:grouping val="stacked"/>
        <c:varyColors val="0"/>
        ${seriesXml}
        <c:axId val="1"/>
        <c:axId val="2"/>
      </c:barChart>`
    : `<c:lineChart>
        <c:grouping val="standard"/>
        <c:varyColors val="0"/>
        ${seriesXml}
        <c:axId val="1"/>
        <c:axId val="2"/>
      </c:lineChart>`;

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="${ns}" xmlns:a="${nsa}" xmlns:r="${nsr}">
  <c:chart>
    <c:title>
      <c:tx>
        <c:rich>
          <a:bodyPr/>
          <a:lstStyle/>
          <a:p>
            <a:r>
              <a:rPr lang="it-IT" sz="1200" b="1"/>
              <a:t>${chart.title}</a:t>
            </a:r>
          </a:p>
        </c:rich>
      </c:tx>
      <c:overlay val="0"/>
    </c:title>
    <c:autoTitleDeleted val="0"/>
    <c:plotArea>
      <c:layout/>
      ${plotContent}
      <c:catAx>
        <c:axId val="1"/>
        <c:scaling><c:orientation val="minMax"/></c:scaling>
        <c:delete val="0"/>
        <c:axPos val="b"/>
        <c:crossAx val="2"/>
      </c:catAx>
      <c:valAx>
        <c:axId val="2"/>
        <c:scaling><c:orientation val="minMax"/></c:scaling>
        <c:delete val="0"/>
        <c:axPos val="l"/>
        <c:numFmt formatCode="#,##0" sourceLinked="0"/>
        <c:crossAx val="1"/>
      </c:valAx>
    </c:plotArea>
    <c:legend>
      <c:legendPos val="b"/>
      <c:overlay val="0"/>
    </c:legend>
    <c:plotVisOnly val="1"/>
  </c:chart>
</c:chartSpace>`;
}

function generateDrawingXml(charts: { id: number; title: string }[]): string {
  const ns = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';
  const nsa = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  const nsr = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

  const anchors = charts.map((c, i) => {
    const startRow = i * 20;
    const endRow = startRow + 18;
    return `
  <xdr:twoCellAnchor>
    <xdr:from>
      <xdr:col>9</xdr:col><xdr:colOff>0</xdr:colOff>
      <xdr:row>${startRow}</xdr:row><xdr:rowOff>0</xdr:rowOff>
    </xdr:from>
    <xdr:to>
      <xdr:col>20</xdr:col><xdr:colOff>0</xdr:colOff>
      <xdr:row>${endRow}</xdr:row><xdr:rowOff>0</xdr:rowOff>
    </xdr:to>
    <xdr:graphicFrame macro="">
      <xdr:nvGraphicFramePr>
        <xdr:cNvPr id="${c.id + 10}" name="Chart ${c.id}"/>
        <xdr:cNvGraphicFramePr/>
      </xdr:nvGraphicFramePr>
      <xdr:xfrm>
        <a:off x="0" y="0"/>
        <a:ext cx="0" cy="0"/>
      </xdr:xfrm>
      <a:graphic>
        <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart">
          <c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="rId${c.id}"/>
        </a:graphicData>
      </a:graphic>
    </xdr:graphicFrame>
    <xdr:clientData/>
  </xdr:twoCellAnchor>`;
  }).join('');

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="${ns}" xmlns:a="${nsa}" xmlns:r="${nsr}">
${anchors}
</xdr:wsDr>`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
