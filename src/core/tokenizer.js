// tokenizer.js - CANONICAL English text tokenization

export function tokenize(text) {
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
  
  const tokens = sentences.map(sentence => ({
    text: sentence,
    type: classifySentence(sentence),
    variables: extractVariables(sentence),
    predicates: extractPredicates(sentence)
  }));
  
  return tokens;
}

function classifySentence(sentence) {
  const lower = sentence.toLowerCase();
  
  if (lower.startsWith('assume') || lower.startsWith('suppose') || lower.startsWith('let')) {
    return 'assumption';
  }
  if (lower.startsWith('therefore') || lower.startsWith('thus') || lower.startsWith('hence')) {
    return 'conclusion';
  }
  if (lower.startsWith('claim') || lower.startsWith('we claim')) {
    return 'claim';
  }
  if (lower.includes('if') && lower.includes('then')) {
    return 'conditional';
  }
  if (lower.startsWith('theorem') || lower.startsWith('lemma') || lower.startsWith('proposition')) {
    return 'theorem';
  }
  if (lower.startsWith('proof') || lower.startsWith('base case') || lower.startsWith('inductive step')) {
    return 'proof_keyword';
  }
  
  return 'statement';
}

function extractVariables(sentence) {
  const vars = [];
  const letPattern = /let\s+(\w+)\s*=\s*(.+)/i;
  const match = sentence.match(letPattern);
  
  if (match) {
    vars.push({
      name: match[1],
      value: match[2].trim()
    });
  }
  
  return vars;
}

function extractPredicates(sentence) {
  return [];
}