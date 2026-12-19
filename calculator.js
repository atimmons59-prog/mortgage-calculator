'use strict';

function monthlyPayment(principal, annualRatePercent, years) {
  const months = Math.round(years * 12);
  const rate = annualRatePercent / 100 / 12;
  if (principal <= 0 || months <= 0) return 0;
  if (rate === 0) return principal / months;
  const factor = Math.pow(1 + rate, months);
  return (principal * rate * factor) / (factor - 1);
}

function computeLoan(input) {
  const loanAmount = input.price - input.downPayment;
  const monthlyPI = monthlyPayment(loanAmount, input.rate, input.years);
  const monthlyExtras = (input.tax + input.insurance) / 12;
  const months = Math.round(input.years * 12);
  const totalInterest = Math.max(0, monthlyPI * months - loanAmount);
  return {
    loanAmount: loanAmount,
    monthlyPI: monthlyPI,
    monthlyExtras: monthlyExtras,
    monthlyTotal: monthlyPI + monthlyExtras,
    totalInterest: totalInterest,
    totalCost: loanAmount + totalInterest,
  };
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

if (typeof document !== 'undefined') {
  const byId = (id) => document.getElementById(id);
  const numberValue = (id) => {
    const value = parseFloat(byId(id).value);
    return Number.isFinite(value) ? value : 0;
  };

  function render() {
    const price = numberValue('price');
    const downPayment = numberValue('down-payment');
    const rate = numberValue('rate');
    const years = parseFloat(byId('years').value);
    const tax = numberValue('tax');
    const insurance = numberValue('insurance');
    const error = byId('error');
    const results = byId('results');

    byId('down-payment-hint').textContent = price > 0
      ? Math.round((downPayment / price) * 100) + '% of home price'
      : '';

    let message = '';
    if (price <= 0) {
      message = 'Enter a home price greater than zero.';
    } else if (downPayment < 0 || downPayment >= price) {
      message = 'Down payment must be between zero and the home price.';
    } else if (rate < 0) {
      message = 'Interest rate cannot be negative.';
    } else if (!(years > 0)) {
      message = 'Choose a valid loan term.';
    }

    if (message) {
      error.textContent = message;
      results.hidden = true;
      return;
    }

    error.textContent = '';
    results.hidden = false;
    const loan = computeLoan({ price, downPayment, rate, years, tax, insurance });
    byId('loan-amount').textContent = formatCurrency(loan.loanAmount);
    byId('monthly-pi').textContent = formatCurrency(loan.monthlyPI);
    byId('total-interest').textContent = formatCurrency(loan.totalInterest);
    byId('total-cost').textContent = formatCurrency(loan.totalCost);

    const extrasRow = byId('extras-row');
    if (loan.monthlyExtras > 0) {
      extrasRow.hidden = false;
      byId('monthly-extras').textContent = formatCurrency(loan.monthlyExtras);
      byId('monthly-total').textContent = formatCurrency(loan.monthlyTotal);
    } else {
      extrasRow.hidden = true;
    }
  }

  ['price', 'down-payment', 'rate', 'years', 'tax', 'insurance'].forEach((id) => {
    byId(id).addEventListener('input', render);
  });
  render();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { monthlyPayment, computeLoan };
}
