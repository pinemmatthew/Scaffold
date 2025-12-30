// syntax.js - Syntax highlighting utilities

const SEMANTIC_PATTERNS = [
  { class: 'syntax-errors', regex: /\b(false|contradiction|absurd|invalid|error)\b/gi },
  { class: 'syntax-structure', regex: /\b(proof|theorem|lemma|case|cases|by|match|subcase|show|qed|done|end)\b/gi },
  { class: 'syntax-definitions', regex: /\b(let|define|definition|variable|object|fun|λ)\b/gi },
  { class: 'syntax-assumptions', regex: /\b(assume|suppose|have|given|intro|exists|forall)\b/gi },
  { class: 'syntax-lemmas', regex: /\b(apply|exact|using|from|rw|simp|sorry|trivial)\b/gi }
];

export function applySyntaxHighlighting(text) {
  let highlighted = escapeHtml(text);
  
  // Apply semantic highlighting patterns
  for (const pattern of SEMANTIC_PATTERNS) {
    highlighted = highlighted.replace(pattern.regex, match => 
      `<span class="${pattern.class}">${match}</span>`
    );
  }
  
  return highlighted;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}