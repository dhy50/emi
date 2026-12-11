export type TenureUnit = 'months' | 'years';

export interface EmiInputs {
  amount: string;
  rate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface ValidationErrors {
  amount?: string;
  rate?: string;
  tenure?: string;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  tenureMonths: number;
}

export const MAX_LOAN_AMOUNT = 1_000_000_000;
export const MAX_INTEREST_RATE = 100;
export const MAX_TENURE_MONTHS = 600;
export const MAX_TENURE_YEARS = 50;

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : Number.NaN;
}

/** Validates raw user input strings for loan amount, annual interest rate, and tenure. */
export function validateEmiInputs(inputs: EmiInputs): ValidationErrors {
  const errors: ValidationErrors = {};

  const amount = parseFiniteNumber(inputs.amount);
  if (amount === null) {
    errors.amount = 'Loan amount is required.';
  } else if (Number.isNaN(amount)) {
    errors.amount = 'Enter a valid number for loan amount.';
  } else if (amount <= 0) {
    errors.amount = 'Loan amount must be greater than 0.';
  } else if (amount > MAX_LOAN_AMOUNT) {
    errors.amount = `Loan amount cannot exceed ${MAX_LOAN_AMOUNT.toLocaleString('en-IN')}.`;
  }

  const rate = parseFiniteNumber(inputs.rate);
  if (rate === null) {
    errors.rate = 'Interest rate is required.';
  } else if (Number.isNaN(rate)) {
    errors.rate = 'Enter a valid number for interest rate.';
  } else if (rate < 0) {
    errors.rate = 'Interest rate cannot be negative.';
  } else if (rate > MAX_INTEREST_RATE) {
    errors.rate = `Interest rate cannot exceed ${MAX_INTEREST_RATE}%.`;
  }

  const tenure = parseFiniteNumber(inputs.tenure);
  if (tenure === null) {
    errors.tenure = 'Tenure is required.';
  } else if (Number.isNaN(tenure)) {
    errors.tenure = 'Enter a valid number for tenure.';
  } else if (tenure <= 0) {
    errors.tenure = 'Tenure must be greater than 0.';
  } else if (!Number.isInteger(tenure)) {
    errors.tenure = 'Tenure must be a whole number.';
  } else if (inputs.tenureUnit === 'years' && tenure > MAX_TENURE_YEARS) {
    errors.tenure = `Tenure cannot exceed ${MAX_TENURE_YEARS} years.`;
  } else if (inputs.tenureUnit === 'months' && tenure > MAX_TENURE_MONTHS) {
    errors.tenure = `Tenure cannot exceed ${MAX_TENURE_MONTHS} months.`;
  }

  return errors;
}

/** Calculates monthly EMI, total interest, and total payment for valid inputs, or returns null when invalid. */
export function calculateEmi(inputs: EmiInputs): EmiResult | null {
  const errors = validateEmiInputs(inputs);
  if (Object.keys(errors).length > 0) {
    return null;
  }

  const principal = Number(inputs.amount.trim());
  const annualRate = Number(inputs.rate.trim());
  const rawTenure = Number(inputs.tenure.trim());
  const tenureMonths = inputs.tenureUnit === 'years' ? rawTenure * 12 : rawTenure;
  const monthlyRate = annualRate / 12 / 100;

  let monthlyEmi: number;
  if (monthlyRate === 0) {
    monthlyEmi = principal / tenureMonths;
  } else {
    const growthFactor = Math.pow(1 + monthlyRate, tenureMonths);
    monthlyEmi = (principal * monthlyRate * growthFactor) / (growthFactor - 1);
  }

  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - principal);

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal,
    tenureMonths,
  };
}

/** Formats a numeric amount as localized currency, falling back safely if locale or currency is invalid. */
export function formatCurrency(value: number, currency = 'INR', locale = 'en-IN'): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

/** Extracts the narrow currency symbol for input prefixes. */
export function getCurrencySymbol(currency = 'INR', locale = 'en-IN'): string {
  try {
    const parts = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    return parts.find((part) => part.type === 'currency')?.value ?? currency;
  } catch {
    return currency;
  }
}
