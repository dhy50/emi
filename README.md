# Loan EMI Calculator Web Component

A lightweight, accessible Loan EMI Calculator built with **React** and exposed as a Shadow DOM **Web Component** (`<loan-emi-calculator>`).

## Features

- **Inputs:** Loan amount, annual interest rate (`% p.a.`), and loan tenure with a **Years / Months** toggle.
- **Validation:** Inline validation for empty, non-numeric, negative, zero, non-integer tenure, and out-of-range values with `aria-invalid` / `role="alert"` accessibility support.
- **Outputs:** Monthly EMI, Total Interest, Total Payment, and a Principal vs. Interest proportion bar.
- **Web Component + React:** Use `<loan-emi-calculator>` in any HTML/JS app (with encapsulated Shadow DOM styles and `emi-change` CustomEvents) or import `<EmiCalculator />` directly in React.

## Getting Started

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Usage

### As a Web Component (`<loan-emi-calculator>`)

```html
<loan-emi-calculator
  amount="500000"
  rate="8.5"
  tenure="20"
  tenure-unit="years"
  currency="INR"
  locale="en-IN"
></loan-emi-calculator>

<script type="module">
  import { registerLoanEmiCalculator } from './src/web-component';

  registerLoanEmiCalculator();

  document
    .querySelector('loan-emi-calculator')
    .addEventListener('emi-change', (e) => {
      console.log('Updated EMI result:', e.detail);
    });
</script>
```

### As a React Component (`<EmiCalculator />`)

```tsx
import { EmiCalculator } from './src/components/EmiCalculator';

export function App() {
  return (
    <EmiCalculator
      defaultAmount="500000"
      defaultRate="8.5"
      defaultTenure="20"
      defaultTenureUnit="years"
      currency="INR"
      locale="en-IN"
    />
  );
}
```

## EMI Formula

For principal $P$, monthly interest rate $r = \frac{R}{12 \times 100}$, and tenure $N$ months:

$$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^N}{(1 + r)^N - 1}$$

When $R = 0\%$, $\text{EMI} = \frac{P}{N}$ and total interest is `0`.
