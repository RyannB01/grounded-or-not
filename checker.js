/** Split simple statements, preserving decimals and noun lists like "books and games". */
function claims(text) {
  return text.split(/(?:[.!?]+(?=\s|$)|[;\n]+|,?\s+but\s+|,?\s+and\s+(?=(?:[a-z]+\s+){1,4}(?:is|are|can|may|must|takes?|costs?|ships?|includes?)\b))/i)
    .map(s => s.trim()).filter(Boolean);
}

// Keep qualifiers, word order, units and currency. Only fold a few common variants.
function normalize(text) {
  return text.toLowerCase().replace(/’/g, "'")
    .replace(/\b(can't|cannot)\b/g, 'can not')
    .replace(/\b(is|are|do|does)n't\b/g, '$1 not')
    .replace(/\byou may (?!not\b)/g, 'you can ')
    .replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
}

function conflict(a, b) {
  // A single explicit negation after the same verb.
  const positive = s => s.replace(/\b(is|are|can) not /, '$1 ');
  if (positive(a) === positive(b) && !/\b(not only|or|if|unless)\b/.test(a + ' ' + b))
    return 'Opposite wording';

  // Compare fixed durations or prices only. Different upper bounds can both be true.
  const number = /\d+(?:\.\d+)?/g;
  if (/\b(?:takes?|costs?|lasts?|is|are) (?:[$₹£€])?\d/.test(a)
      && !/\b(?:not|or|from|between|about|if)\b|[-–+]/.test(a + ' ' + b)
      && a.match(number)?.length === 1 && b.match(number)?.length === 1
      && a.replace(number, '#') === b.replace(number, '#')
      && Number(a.match(number)[0]) !== Number(b.match(number)[0]))
    return 'Different fixed value';
}

function keywords(text) {
  return new Set((text.match(/[a-z]+/g) || []).filter(word =>
    !/^(the|a|an|to|are|is|can|must|not|you|your|we|our|on|in|at|for|of|and|it)$/.test(word)));
}

function check(reference, answer, required = []) {
  if (!reference.trim() || !answer.trim()) throw new Error('Enter both a reference and an answer.');
  const policy = claims(reference).map(text => ({ text, key: normalize(text) }));
  const parts = claims(answer);
  if (!policy.length || !parts.length) throw new Error('Enter statements in both fields.');
  const results = parts.map(claim => {
    const key = normalize(claim);
    const words = keywords(key);
    let match, opposite, reason, closest, best = 0;
    for (const line of policy) {
      if (key === line.key) {
        match = line.text;
        continue;
      }
      const difference = conflict(key, line.key);
      if (difference) {
        opposite = line.text;
        reason = difference;
      }
      const overlap = [...keywords(line.key)].filter(w => words.has(w)).length;
      if (overlap > best) {
        best = overlap;
        closest = line.text;
      }
    }
    if (match && opposite)
      return { claim, verdict: 'review', reason: 'Policy conflicts with itself', evidence: [match, opposite] };
    if (match)
      return { claim, verdict: 'supported', reason: 'Matches policy wording', evidence: [match] };
    if (opposite)
      return { claim, verdict: 'contradicted', reason, evidence: [opposite] };
    return { claim, verdict: 'unsupported', reason: closest ? 'Related wording only' : 'No shared keywords (possibly off topic)',
      evidence: closest ? [closest] : [] };
  });
  // Only check facts explicitly requested by the caller and present in the policy.
  const missing = required.filter(fact => {
    const key = normalize(fact);
    if (!policy.some(line => line.key === key)) throw new Error('Required fact absent from policy: ' + fact);
    return !results.some(row => normalize(row.claim) === key);
  });
  return { results, missing };
}

if (typeof module !== 'undefined') {
  module.exports = { check };
  if (require.main === module) {
    const [reference, answer, ...required] = process.argv.slice(2);
    try {
      const output = reference === undefined
        ? require('./examples').map(e => ({ ...e, ...check(e.reference, e.answer, e.required) }))
        : check(reference, answer || '', required);
      console.log(JSON.stringify(output, null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
