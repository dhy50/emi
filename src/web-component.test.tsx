import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { EmiCalculator } from './components/EmiCalculator';
import { registerLoanEmiCalculator } from './web-component';

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('EmiCalculator React component', () => {
  it('starts at zero until the user enters loan inputs and calculates EMI', () => {
    render(<EmiCalculator />);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByTestId('monthly-emi').textContent).toBe('₹0.00');
    expect(screen.getByTestId('total-interest').textContent).toBe('₹0.00');
    expect(screen.getByTestId('total-payment').textContent).toBe('₹0.00');

    const amountInput = screen.getByLabelText('Loan Amount');
    const rateInput = screen.getByLabelText('Annual Interest Rate');
    const tenureInput = screen.getByLabelText('Loan Tenure');

    fireEvent.change(amountInput, { target: { value: '500000' } });
    fireEvent.change(rateInput, { target: { value: '8.5' } });
    fireEvent.change(tenureInput, { target: { value: '20' } });

    expect(screen.getByTestId('monthly-emi').textContent).toBe('₹4,339.12');
    expect(screen.getByTestId('total-interest').textContent).toBe('₹5,41,387.88');

    fireEvent.change(amountInput, { target: { value: '12000' } });
    fireEvent.change(rateInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Months' }));
    fireEvent.change(tenureInput, { target: { value: '12' } });

    expect(screen.getByTestId('monthly-emi').textContent).toBe('₹1,000.00');
    expect(screen.getByTestId('total-interest').textContent).toBe('₹0.00');
  });

  it('displays validation messages and clears outputs on invalid input', () => {
    render(<EmiCalculator />);

    const rateInput = screen.getByLabelText('Annual Interest Rate');
    fireEvent.change(rateInput, { target: { value: '-5' } });

    expect(screen.getByRole('alert').textContent).toBe(
      'Interest rate cannot be negative.'
    );
    expect(screen.getByTestId('monthly-emi').textContent).toBe('—');
    expect(screen.getByTestId('total-interest').textContent).toBe('—');
  });
});

describe('<loan-emi-calculator> Web Component', () => {
  it('mounts inside Shadow DOM with attributes and emits emi-change events', async () => {
    registerLoanEmiCalculator();

    const element = document.createElement('loan-emi-calculator');
    element.setAttribute('amount', '100000');
    element.setAttribute('rate', '10');
    element.setAttribute('tenure', '12');
    element.setAttribute('tenure-unit', 'months');

    const events: unknown[] = [];
    element.addEventListener('emi-change', (event) => {
      events.push((event as CustomEvent).detail);
    });

    act(() => {
      document.body.appendChild(element);
    });

    await waitFor(() => {
      const shadowEmi = element.shadowRoot?.querySelector(
        '[data-testid="monthly-emi"]'
      );
      expect(shadowEmi?.textContent).toBe('₹8,791.59');
    });

    const shadowInterest = element.shadowRoot?.querySelector(
      '[data-testid="total-interest"]'
    );
    expect(shadowInterest?.textContent).toBe('₹5,499.06');
    expect(events.length).toBeGreaterThan(0);

    act(() => {
      element.setAttribute('amount', '200000');
    });

    await waitFor(() => {
      const shadowEmi = element.shadowRoot?.querySelector(
        '[data-testid="monthly-emi"]'
      );
      expect(shadowEmi?.textContent).toBe('₹17,583.18');
    });

    act(() => {
      element.remove();
    });
  });
});
