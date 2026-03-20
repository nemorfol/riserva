export interface InputParams {
  propertyValue: number;
  downPayment: number;
  annualRate: number;
  installments: number;
  paymentFrequency: 'monthly' | 'quarterly' | 'semiannual' | 'annual';
  amortizationMethod: 'french' | 'italian';
  reinvestmentRate: number;
  inflationRate: number;
  propertyType: 'prima_casa' | 'seconda_casa';
  annualIncome: number; // Reddito annuo lordo per calcolo IRPEF
  annualPropertyAppreciation: number; // Rivalutazione annua immobile %
}

export interface AmortizationRow {
  period: number;
  payment: number;
  principal: number;
  interest: number;
  remainingBalance: number;
  totalPaidSoFar: number;
  totalInterestSoFar: number;
  totalPrincipalSoFar: number;
  realPayment: number;
  realRemainingBalance: number;
}

export interface InvestmentRow {
  period: number;
  contribution: number;
  portfolioValue: number;
  totalContributed: number;
  gains: number;
  realPortfolioValue: number;
}

export interface TaxBreakdown {
  irpefOnInterest: number;
  irpefDetails: IrpefBracketDetail[];
  registrationTax: number;
  cadastralTax: number;
  mortgageTax: number;
  notaryFees: number;
  totalBuyerCosts: number;
  totalSellerTax: number;
}

export interface IrpefBracketDetail {
  bracket: string;
  rate: number;
  taxableInBracket: number;
  tax: number;
}

export interface SimulationResults {
  amortization: AmortizationRow[];
  investment: InvestmentRow[];
  taxes: TaxBreakdown;
  summary: SimulationSummary;
}

export interface SimulationSummary {
  totalPaid: number;
  totalInterest: number;
  totalPrincipal: number;
  effectiveRate: number;
  monthlyPayment: number;
  finalInvestmentValue: number;   // Acquirente: PAC con stessi flussi
  investmentGain: number;
  opportunityCost: number;        // Acquirente: PAC - immobile
  propertyFinalValue: number;
  realTotalPaid: number;
  realTotalInterest: number;
  netAdvantageProperty: number;
  sellerLumpSum: number;          // Venditore: vendita immediata + lump-sum
  sellerRiservaReinvested: number; // Venditore: riserva reinvestita (PAC)
}
