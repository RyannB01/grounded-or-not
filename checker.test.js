const test = require('node:test');
const assert = require('node:assert/strict');
const { check } = require('./checker');
const examples = require('./examples');

const expected = {
  Supported: ['supported'],
  Unsupported: ['unsupported'],
  Mixed: ['supported', 'contradicted', 'unsupported'],
  Contradiction: ['contradicted'],
  'Off topic': ['unsupported'],
};

for (const e of examples) {
  test(e.name, () => {
    const { results, missing } = check(e.reference, e.answer, e.required);
    assert.deepEqual(results.map(row => row.verdict), expected[e.name]);
    assert.deepEqual(missing, e.name === 'Mixed' ? ['A receipt is required.'] : []);
    for (const row of results)
      for (const quote of row.evidence) assert.ok(e.reference.includes(quote));
    if (e.name === 'Off topic') assert.deepEqual(results[0].evidence, []);
  });
}

test('keeps decimals and splits two independent clauses', () => {
  const { results } = check('Delivery costs $2.50. Returns are free.',
    'Delivery costs $2.75 and returns are free.');
  assert.deepEqual(results.map(r => r.verdict), ['contradicted', 'supported']);
});

test('shared words cannot establish support', () => {
  for (const [policy, reply] of [
    ['Only unopened items are eligible.', 'Items are eligible.'],
    ['Customers pay sellers.', 'Sellers pay customers.'],
    ['Delivery takes 3 business days.', 'Delivery takes 3 days.'],
    ['Orders ship within 4 days.', 'Orders ship within 3 days.'],
  ]) assert.equal(check(policy, reply).results[0].verdict, 'unsupported');
});

test('conflicting statements require review regardless of order', () => {
  const yes = 'Returns are free.';
  const no = 'Returns are not free.';
  for (const policy of [yes + ' ' + no, no + ' ' + yes]) {
    const [row] = check(policy, yes).results;
    assert.equal(row.verdict, 'review');
    assert.equal(row.evidence.length, 2);
  }
});

test('required facts are explicit and checked against the reference', () => {
  assert.deepEqual(check('ID is required.', 'ID is required.', ['ID is required']).missing, []);
  assert.throws(() => check('ID is required.', 'OK', ['Bring cash']), /absent/);
  assert.throws(() => check(' ', 'OK'), /Enter/);
});
