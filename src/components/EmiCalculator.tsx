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
  defaultAmount = '',
  defaultRate = '',
  defaultTenure = '',
  defaultTenureUnit = 'years',
  currency = 'INR',
  locale = 'en-IN',
  onResultChange,
}: EmiCalculatorProps) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [tenure, setTenure] = useState(defaultTenure);
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>(defaultTenureUnit);
  const [touched, setTouched] = useState({
    amount: false,
    rate: false,
    tenure: false,
  });

  useEffect(() => {
    setAmount(defaultAmount);
    setTouched((prev) => ({ ...prev, amount: false }));
  }, [defaultAmount]);

  useEffect(() => {
    setRate(defaultRate);
    setTouched((prev) => ({ ...prev, rate: false }));
  }, [defaultRate]);

  useEffect(() => {
    setTenure(defaultTenure);
    setTouched((prev) => ({ ...prev, tenure: false }));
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
  const visibleErrors = useMemo(
    () => ({
      amount: touched.amount || amount !== '' ? errors.amount : undefined,
      rate: touched.rate || rate !== '' ? errors.rate : undefined,
      tenure: touched.tenure || tenure !== '' ? errors.tenure : undefined,
    }),
    [errors, touched, amount, rate, tenure]
  );
  const hasVisibleErrors = Boolean(
    visibleErrors.amount || visibleErrors.rate || visibleErrors.tenure
  );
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
    setTouched({ amount: false, rate: false, tenure: false });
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
              className={`emi-input has-prefix${visibleErrors.amount ? ' has-error' : ''}`}
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setTouched((prev) => ({ ...prev, amount: true }));
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, amount: true }))}
              aria-invalid={Boolean(visibleErrors.amount)}
              aria-describedby={visibleErrors.amount ? amountErrorId : undefined}
              placeholder="0"
            />
          </div>
          {visibleErrors.amount && (
            <p id={amountErrorId} className="emi-error" role="alert">
              {visibleErrors.amount}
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
              className={`emi-input has-suffix${visibleErrors.rate ? ' has-error' : ''}`}
              value={rate}
              onChange={(event) => {
                setRate(event.target.value);
                setTouched((prev) => ({ ...prev, rate: true }));
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, rate: true }))}
              aria-invalid={Boolean(visibleErrors.rate)}
              aria-describedby={visibleErrors.rate ? rateErrorId : undefined}
              placeholder="0"
            />
            <span className="emi-affix emi-affix-suffix" aria-hidden="true">
              % p.a.
            </span>
          </div>
          {visibleErrors.rate && (
            <p id={rateErrorId} className="emi-error" role="alert">
              {visibleErrors.rate}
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
              className={`emi-input has-suffix${visibleErrors.tenure ? ' has-error' : ''}`}
              value={tenure}
              onChange={(event) => {
                setTenure(event.target.value);
                setTouched((prev) => ({ ...prev, tenure: true }));
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, tenure: true }))}
              aria-invalid={Boolean(visibleErrors.tenure)}
              aria-describedby={visibleErrors.tenure ? tenureErrorId : undefined}
              placeholder="0"
            />
            <span className="emi-affix emi-affix-suffix" aria-hidden="true">
              {tenureUnit}
            </span>
          </div>
          {visibleErrors.tenure && (
            <p id={tenureErrorId} className="emi-error" role="alert">
              {visibleErrors.tenure}
            </p>
          )}
        </div>
      </form>

      <div className="emi-results" role="status" aria-live="polite">
        <div className="emi-primary-output">
          <span className="emi-output-label">Monthly EMI</span>
          <span className="emi-primary-value" data-testid="monthly-emi">
            {result
              ? formatCurrency(result.monthlyEmi, currency, locale)
              : hasVisibleErrors
                ? '—'
                : formatCurrency(0, currency, locale)}
          </span>
        </div>

        <div className="emi-secondary-grid">
          <div className="emi-stat">
            <span className="emi-output-label">Total Interest</span>
            <span className="emi-stat-value" data-testid="total-interest">
              {result
                ? formatCurrency(result.totalInterest, currency, locale)
                : hasVisibleErrors
                  ? '—'
                  : formatCurrency(0, currency, locale)}
            </span>
          </div>
          <div className="emi-stat">
            <span className="emi-output-label">Total Payment</span>
            <span className="emi-stat-value" data-testid="total-payment">
              {result
                ? formatCurrency(result.totalPayment, currency, locale)
                : hasVisibleErrors
                  ? '—'
                  : formatCurrency(0, currency, locale)}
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
            {hasVisibleErrors
              ? 'Fix the highlighted input fields above to calculate your EMI.'
              : 'Enter loan amount, interest rate, and tenure above to calculate your EMI.'}
          </p>
        )}
      </div>
    </section>
  );
}
