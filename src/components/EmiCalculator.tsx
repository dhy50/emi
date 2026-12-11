import { useEffect, useId, useMemo, useState } from 'react';
import {
  calculateEmi,
  EmiResult,
  formatCurrency,
  getCurrencySymbol,
  MAX_INTEREST_RATE,
  MAX_LOAN_AMOUNT,
  MAX_TENURE_MONTHS,
  MAX_TENURE_YEARS,
  TenureUnit,
  validateEmiInputs,
} from '../utils/emi';

export interface EmiCalculatorProps {
  defaultAmount?: string;
  defaultRate?: string;
  defaultTenure?: string;
  defaultTenureUnit?: TenureUnit;
  currency?: string;
  locale?: string;
  onResultChange?: (result: EmiResult | null) => void;
}

export function EmiCalculator({
  defaultAmount = '500000',
  defaultRate = '8.5',
  defaultTenure = '20',
  defaultTenureUnit = 'years',
  currency = 'INR',
  locale = 'en-IN',
  onResultChange,
}: EmiCalculatorProps) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [tenure, setTenure] = useState(defaultTenure);
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>(defaultTenureUnit);

  useEffect(() => {
    setAmount(defaultAmount);
  }, [defaultAmount]);

  useEffect(() => {
    setRate(defaultRate);
  }, [defaultRate]);

  useEffect(() => {
    setTenure(defaultTenure);
  }, [defaultTenure]);

  useEffect(() => {
    setTenureUnit(defaultTenureUnit);
  }, [defaultTenureUnit]);

  const baseId = useId();
  const amountId = `${baseId}-amount`;
  const amountErrorId = `${baseId}-amount-error`;
  const rateId = `${baseId}-rate`;
  const rateErrorId = `${baseId}-rate-error`;
  const tenureId = `${baseId}-tenure`;
  const tenureErrorId = `${baseId}-tenure-error`;

  const inputs = useMemo(
    () => ({ amount, rate, tenure, tenureUnit }),
    [amount, rate, tenure, tenureUnit]
  );

  const errors = useMemo(() => validateEmiInputs(inputs), [inputs]);
  const result = useMemo(() => calculateEmi(inputs), [inputs]);

  useEffect(() => {
    onResultChange?.(result);
  }, [result, onResultChange]);

  const currencySymbol = useMemo(
    () => getCurrencySymbol(currency, locale),
    [currency, locale]
  );

  const handleReset = () => {
    setAmount(defaultAmount);
    setRate(defaultRate);
    setTenure(defaultTenure);
    setTenureUnit(defaultTenureUnit);
  };

  const handleUnitChange = (nextUnit: TenureUnit) => {
    if (nextUnit === tenureUnit) {
      return;
    }
    setTenureUnit(nextUnit);
  };

  const principalShare =
    result && result.totalPayment > 0
      ? (result.principal / result.totalPayment) * 100
      : 100;
  const interestShare = 100 - principalShare;

  return (
    <section className="emi-card" aria-label="Loan EMI Calculator">
      <header className="emi-header">
        <div>
          <h2 className="emi-title">Loan EMI Calculator</h2>
          <p className="emi-subtitle">Estimate your monthly payment and total interest</p>
        </div>
        <button type="button" className="emi-reset-btn" onClick={handleReset}>
          Reset
        </button>
      </header>

      <form className="emi-form" onSubmit={(event) => event.preventDefault()} noValidate>
        <div className="emi-field">
          <label className="emi-label" htmlFor={amountId}>
            Loan Amount
          </label>
          <div className="emi-input-wrap">
            <span className="emi-affix emi-affix-prefix" aria-hidden="true">
              {currencySymbol}
            </span>
            <input
              id={amountId}
              type="number"
              inputMode="decimal"
              min="1"
              max={MAX_LOAN_AMOUNT}
              step="any"
              className={`emi-input has-prefix${errors.amount ? ' has-error' : ''}`}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? amountErrorId : undefined}
              placeholder="e.g. 500000"
            />
          </div>
          {errors.amount && (
            <p id={amountErrorId} className="emi-error" role="alert">
              {errors.amount}
            </p>
          )}
        </div>

        <div className="emi-field">
          <label className="emi-label" htmlFor={rateId}>
            Annual Interest Rate
          </label>
          <div className="emi-input-wrap">
            <input
              id={rateId}
              type="number"
              inputMode="decimal"
              min="0"
              max={MAX_INTEREST_RATE}
              step="0.01"
              className={`emi-input has-suffix${errors.rate ? ' has-error' : ''}`}
              value={rate}
              onChange={(event) => setRate(event.target.value)}
              aria-invalid={Boolean(errors.rate)}
              aria-describedby={errors.rate ? rateErrorId : undefined}
              placeholder="e.g. 8.5"
            />
            <span className="emi-affix emi-affix-suffix" aria-hidden="true">
              % p.a.
            </span>
          </div>
          {errors.rate && (
            <p id={rateErrorId} className="emi-error" role="alert">
              {errors.rate}
            </p>
          )}
        </div>

        <div className="emi-field">
          <div className="emi-label-row">
            <label className="emi-label" htmlFor={tenureId}>
              Loan Tenure
            </label>
            <div className="emi-unit-toggle" role="group" aria-label="Tenure unit">
              <button
                type="button"
                className={`emi-unit-btn${tenureUnit === 'years' ? ' is-active' : ''}`}
                aria-pressed={tenureUnit === 'years'}
                onClick={() => handleUnitChange('years')}
              >
                Years
              </button>
              <button
                type="button"
                className={`emi-unit-btn${tenureUnit === 'months' ? ' is-active' : ''}`}
                aria-pressed={tenureUnit === 'months'}
                onClick={() => handleUnitChange('months')}
              >
                Months
              </button>
            </div>
          </div>
          <div className="emi-input-wrap">
            <input
              id={tenureId}
              type="number"
              inputMode="numeric"
              min="1"
              max={tenureUnit === 'years' ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS}
              step="1"
              className={`emi-input has-suffix${errors.tenure ? ' has-error' : ''}`}
              value={tenure}
              onChange={(event) => setTenure(event.target.value)}
              aria-invalid={Boolean(errors.tenure)}
              aria-describedby={errors.tenure ? tenureErrorId : undefined}
              placeholder={tenureUnit === 'years' ? 'e.g. 20' : 'e.g. 240'}
            />
            <span className="emi-affix emi-affix-suffix" aria-hidden="true">
              {tenureUnit}
            </span>
          </div>
          {errors.tenure && (
            <p id={tenureErrorId} className="emi-error" role="alert">
              {errors.tenure}
            </p>
          )}
        </div>
      </form>

      <div className="emi-results" role="status" aria-live="polite">
        <div className="emi-primary-output">
          <span className="emi-output-label">Monthly EMI</span>
          <span className="emi-primary-value" data-testid="monthly-emi">
            {result ? formatCurrency(result.monthlyEmi, currency, locale) : '—'}
          </span>
        </div>

        <div className="emi-secondary-grid">
          <div className="emi-stat">
            <span className="emi-output-label">Total Interest</span>
            <span className="emi-stat-value" data-testid="total-interest">
              {result ? formatCurrency(result.totalInterest, currency, locale) : '—'}
            </span>
          </div>
          <div className="emi-stat">
            <span className="emi-output-label">Total Payment</span>
            <span className="emi-stat-value" data-testid="total-payment">
              {result ? formatCurrency(result.totalPayment, currency, locale) : '—'}
            </span>
          </div>
        </div>

        {result ? (
          <div className="emi-bar-section">
            <div className="emi-bar-track" aria-hidden="true">
              <div
                className="emi-bar-principal"
                style={{ width: `${principalShare.toFixed(2)}%` }}
              />
              <div
                className="emi-bar-interest"
                style={{ width: `${interestShare.toFixed(2)}%` }}
              />
            </div>
            <div className="emi-bar-legend">
              <span className="emi-legend-item">
                <span className="emi-dot emi-dot-principal" />
                Principal ({principalShare.toFixed(1)}%)
              </span>
              <span className="emi-legend-item">
                <span className="emi-dot emi-dot-interest" />
                Interest ({interestShare.toFixed(1)}%)
              </span>
            </div>
          </div>
        ) : (
          <p className="emi-invalid-note">
            Fix the highlighted input fields above to calculate your EMI.
          </p>
        )}
      </div>
    </section>
  );
}
