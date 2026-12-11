import { describe, expect, it } from 'vitest';
import { calculateEmi, formatCurrency, validateEmiInputs } from './emi';

describe('validateEmiInputs', () => {
  it('returns no errors for valid inputs', () => {
    const errors = validateEmiInputs({
      amount: '500000',
      rate: '8.5',
      tenure: '20',
      tenureUnit: 'years',
    });
    expect(errors).toEqual({});
  });

  it('validates empty, non-numeric, negative, and oversized inputs', () => {
    expect(
      validateEmiInputs({
        amount: '',
        rate: '-1',
        tenure: '12.5',
        tenureUnit: 'months',
      })
    ).toEqual({
      amount: 'Loan amount is required.',
      rate: 'Interest rate cannot be negative.',
      tenure: 'Tenure must be a whole number.',
    });

    expect(
      validateEmiInputs({
        amount: '0',
        rate: '105',
        tenure: '601',
        tenureUnit: 'months',
      })
    ).toEqual({
      amount: 'Loan amount must be greater than 0.',
      rate: 'Interest rate cannot exceed 100%.',
      tenure: 'Tenure cannot exceed 600 months.',
    });
  });

  it('rejects years above 50', () => {
    const errors = validateEmiInputs({
      amount: '100000',
      rate: '7',
      tenure: '51',
      tenureUnit: 'years',
    });
    expect(errors.tenure).toBe('Tenure cannot exceed 50 years.');
  });
});

describe('calculateEmi', () => {
  it('computes monthly EMI and total interest accurately for standard loans', () => {
    const result = calculateEmi({
      amount: '500000',
      rate: '8.5',
      tenure: '20',
      tenureUnit: 'years',
    });

    expect(result).not.toBeNull();
    expect(result!.tenureMonths).toBe(240);
    expect(result!.monthlyEmi).toBeCloseTo(4339.12, 2);
    expect(result!.totalPayment).toBeCloseTo(1041387.88, 2);
    expect(result!.totalInterest).toBeCloseTo(541387.88, 2);
  });

  it('handles 0% interest rate without division by zero', () => {
    const result = calculateEmi({
      amount: '12000',
      rate: '0',
      tenure: '12',
      tenureUnit: 'months',
    });

    expect(result).toEqual({
      monthlyEmi: 1000,
      totalInterest: 0,
      totalPayment: 12000,
      principal: 12000,
      tenureMonths: 12,
    });
  });

  it('returns null when any input is invalid', () => {
    expect(
      calculateEmi({
        amount: '-5000',
        rate: '8.5',
        tenure: '10',
        tenureUnit: 'years',
      })
    ).toBeNull();
  });
});

describe('formatCurrency', () => {
  it('formats INR amounts by default with Indian numbering and falls back on invalid currency', () => {
    expect(formatCurrency(541387.88)).toBe('₹5,41,387.88');
    expect(formatCurrency(4339.12, 'USD', 'en-US')).toBe('$4,339.12');
    expect(formatCurrency(100, 'INVALID_CODE', 'en-IN')).toBe('INVALID_CODE 100.00');
  });
});
