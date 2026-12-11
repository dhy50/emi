import { createRoot, Root } from 'react-dom/client';
import { EmiCalculator } from './components/EmiCalculator';
import calculatorStyles from './styles/calculator.css?inline';
import { EmiResult, TenureUnit } from './utils/emi';

const ELEMENT_TAG = 'loan-emi-calculator';

/** Custom Element (<loan-emi-calculator>) wrapping the React EmiCalculator inside a Shadow DOM. */
export class LoanEmiCalculatorElement extends HTMLElement {
  static get observedAttributes() {
    return ['amount', 'rate', 'tenure', 'tenure-unit', 'currency', 'locale'];
  }

  private root: Root | null = null;
  private mountPoint: HTMLDivElement | null = null;

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: 'open' });
      const styleElement = document.createElement('style');
      styleElement.textContent = calculatorStyles;
      shadow.appendChild(styleElement);

      this.mountPoint = document.createElement('div');
      shadow.appendChild(this.mountPoint);
    }

    if (this.mountPoint && !this.root) {
      this.root = createRoot(this.mountPoint);
    }

    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = null;
  }

  private handleResultChange = (result: EmiResult | null) => {
    this.dispatchEvent(
      new CustomEvent<EmiResult | null>('emi-change', {
        detail: result,
        bubbles: true,
        composed: true,
      })
    );
  };

  private render() {
    if (!this.root) {
      return;
    }

    const tenureUnitAttr = this.getAttribute('tenure-unit');
    const defaultTenureUnit: TenureUnit =
      tenureUnitAttr === 'months' ? 'months' : 'years';

    this.root.render(
      <EmiCalculator
        defaultAmount={this.getAttribute('amount') ?? '500000'}
        defaultRate={this.getAttribute('rate') ?? '8.5'}
        defaultTenure={this.getAttribute('tenure') ?? '20'}
        defaultTenureUnit={defaultTenureUnit}
        currency={this.getAttribute('currency') ?? 'USD'}
        locale={this.getAttribute('locale') ?? 'en-US'}
        onResultChange={this.handleResultChange}
      />
    );
  }
}

export function registerLoanEmiCalculator(tagName = ELEMENT_TAG) {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, LoanEmiCalculatorElement);
  }
}

export { EmiCalculator };
export type { EmiResult, TenureUnit };
