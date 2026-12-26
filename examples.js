const examples = [
  {
    name: 'Supported',
    reference: 'You may return unopened items within 30 days. Return shipping is free.',
    answer: 'You can return unopened items within 30 days.',
  },
  {
    name: 'Unsupported',
    reference: 'Standard shipping takes 5 days.',
    answer: 'Standard shipping is free.',
  },
  {
    name: 'Mixed',
    reference: 'Refunds take 5 business days. A receipt is required. Exchanges are free.',
    answer: 'Exchanges are free, but refunds take 2 business days. Refunds include shipping costs.',
    required: ['A receipt is required.'],
  },
  {
    name: 'Contradiction',
    reference: 'Gift cards are not refundable.',
    answer: 'Gift cards are refundable.',
  },
  {
    name: 'Off topic',
    reference: 'Orders ship on Mondays.',
    answer: 'The museum opens at noon.',
  },
];

if (typeof module !== 'undefined') module.exports = examples;
