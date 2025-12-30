/// symbols.js - LEFT DRAWER: Math symbol palette

const SYMBOLS = {
  scripts: {
    title: 'Scripts',
    type: 'controls',
    items: [
      { id: 'superscript', label: 'x²', action: 'superscript' },
      { id: 'subscript', label: 'x₂', action: 'subscript' }
    ]
  },
  greekLower: {
    title: 'Greek Lowercase',
    symbols: ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'π', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω']
  },
  greekUpper: {
    title: 'Greek Uppercase',
    symbols: ['Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Π', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω']
  },
  logic: {
    title: 'Logic',
    symbols: ['¬', '∧', '∨', '⊕', '∀', '∃', '∄', '⇒', '⇔', '→', '↔', '∴', '∵', '⊤', '⊥', '⊢', '⊨', '⊣']
  },
  sets: {
    title: 'Sets',
    symbols: ['∅', '∈', '∉', '∋', '∌', '∪', '∩', '⊂', '⊃', '⊆', '⊇', '⊈', '⊉', '⊊', '⊋', '∖', '×', '⊎']
  },
  relations: {
    title: 'Relations',
    symbols: ['=', '≠', '<', '>', '≤', '≥', '≪', '≫', '≈', '≅', '≡', '≢', '≃', '≄', '≺', '≻', '≼', '≽', '⊥', '∥', '∦', '∼', '≁', '∝']
  },
  operators: {
    title: 'Operators',
    symbols: ['+', '−', '±', '∓', '×', '÷', '∗', '∘', '•', '⊗', '⊙', '⊕', '⊖', '⊘', '⊚', '⊛']
  },
  calculus: {
    title: 'Calculus',
    symbols: ['∫', '∬', '∭', '∮', '∯', '∰', '∱', '∲', '∳', '∂', '∇', 'Δ', '∑', '∏', '∐', '⨀', '⨁', '⨂']
  },
  arrows: {
    title: 'Arrows',
    symbols: ['→', '←', '↑', '↓', '↔', '↕', '⇒', '⇐', '⇑', '⇓', '⇔', '⇕', '↦', '↣', '⇝', '⟶', '⟵', '⟷']
  },
  numberSets: {
    title: 'Number Sets',
    symbols: ['ℕ', 'ℤ', 'ℚ', 'ℝ', 'ℂ', 'ℙ', 'ℍ', '𝔽']
  },
  special: {
    title: 'Special',
    symbols: ['∞', 'ℵ', '∝', '∠', '∡', '∢', '⊿', '√', '∛', '∜', '°', '′', '″', '‴', '∎', '□', '∴', '∵']
  },
  brackets: {
    title: 'Brackets',
    symbols: ['⟨', '⟩', '⟦', '⟧', '⌈', '⌉', '⌊', '⌋', '⦃', '⦄', '⦅', '⦆']
  }
};

const SUPERSCRIPT_MAP = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ', 'a': 'ᵃ', 'b': 'ᵇ', 'c': 'ᶜ', 'd': 'ᵈ', 'e': 'ᵉ', 'f': 'ᶠ', 'g': 'ᵍ', 'h': 'ʰ',
  'j': 'ʲ', 'k': 'ᵏ', 'l': 'ˡ', 'm': 'ᵐ', 'o': 'ᵒ', 'p': 'ᵖ', 'r': 'ʳ', 's': 'ˢ', 't': 'ᵗ', 'u': 'ᵘ',
  'v': 'ᵛ', 'w': 'ʷ', 'x': 'ˣ', 'y': 'ʸ', 'z': 'ᶻ',
  'A': 'ᴬ', 'B': 'ᴮ', 'D': 'ᴰ', 'E': 'ᴱ', 'G': 'ᴳ', 'H': 'ᴴ', 'I': 'ᴵ', 'J': 'ᴶ', 'K': 'ᴷ', 'L': 'ᴸ',
  'M': 'ᴹ', 'N': 'ᴺ', 'O': 'ᴼ', 'P': 'ᴾ', 'R': 'ᴿ', 'T': 'ᵀ', 'U': 'ᵁ', 'V': 'ⱽ', 'W': 'ᵂ'
};

const SUBSCRIPT_MAP = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  'a': 'ₐ', 'e': 'ₑ', 'o': 'ₒ', 'x': 'ₓ', 'h': 'ₕ', 'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'p': 'ₚ',
  's': 'ₛ', 't': 'ₜ', 'i': 'ᵢ', 'j': 'ⱼ', 'r': 'ᵣ', 'u': 'ᵤ', 'v': 'ᵥ',
  'β': 'ᵦ', 'γ': 'ᵧ', 'ρ': 'ᵨ', 'φ': 'ᵩ', 'χ': 'ᵪ'
};

export function initSymbols() {
  const content = document.getElementById('symbolsContent');
  const symbolsBtn = document.getElementById('symbolsBtn');
  const sidebar = document.getElementById('symbolSidebar');
  
  // Render symbol palette
  content.innerHTML = renderSymbolPalette();
  
  // Toggle sidebar
  symbolsBtn.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');
    symbolsBtn.classList.toggle('active', isOpen);
    
    if (isOpen) {
      document.getElementById('templateSidebar').classList.remove('open');
      document.getElementById('templatesBtn').classList.remove('active');
    }
  });
  
  // Symbol click handlers
  content.addEventListener('click', (e) => {
    if (e.target.classList.contains('symbol-btn')) {
      insertSymbol(e.target.dataset.symbol);
    } else if (e.target.classList.contains('script-btn')) {
      const action = e.target.dataset.action;
      if (action === 'superscript') convertToSuperscript();
      else if (action === 'subscript') convertToSubscript();
    }
  });
}

function renderSymbolPalette() {
  let html = '';
  
  for (const [key, section] of Object.entries(SYMBOLS)) {
    html += `<div class="symbol-section"><h4>${section.title}</h4>`;
    
    if (section.type === 'controls') {
      html += `<div class="script-controls">`;
      section.items.forEach(item => {
        html += `<button class="script-btn" data-action="${item.action}">${item.label}</button>`;
      });
      html += `</div>`;
    } else {
      html += `<div class="symbol-grid">`;
      section.symbols.forEach(sym => {
        html += `<button class="symbol-btn" data-symbol="${sym}">${sym}</button>`;
      });
      html += `</div>`;
    }
    
    html += `</div>`;
  }
  
  return html;
}

function insertSymbol(symbol) {
  const input = document.getElementById('englishInput');
  const start = input.selectionStart;
  const end = input.selectionEnd;
  const text = input.value;
  
  input.value = text.substring(0, start) + symbol + text.substring(end);
  input.selectionStart = input.selectionEnd = start + symbol.length;
  input.focus();
  input.dispatchEvent(new Event('input'));
}

function convertToSuperscript() {
  const input = document.getElementById('englishInput');
  const start = input.selectionStart;
  const end = input.selectionEnd;
  
  if (start === end) {
    alert('Please select text to convert to superscript.');
    return;
  }
  
  const text = input.value;
  const selected = text.substring(start, end);
  const converted = selected.split('').map(c => SUPERSCRIPT_MAP[c] || c).join('');
  
  input.value = text.substring(0, start) + converted + text.substring(end);
  input.selectionStart = start;
  input.selectionEnd = start + converted.length;
  input.focus();
  input.dispatchEvent(new Event('input'));
}

function convertToSubscript() {
  const input = document.getElementById('englishInput');
  const start = input.selectionStart;
  const end = input.selectionEnd;
  
  if (start === end) {
    alert('Please select text to convert to subscript.');
    return;
  }
  
  const text = input.value;
  const selected = text.substring(start, end);
  const converted = selected.split('').map(c => SUBSCRIPT_MAP[c] || c).join('');
  
  input.value = text.substring(0, start) + converted + text.substring(end);
  input.selectionStart = start;
  input.selectionEnd = start + converted.length;
  input.focus();
  input.dispatchEvent(new Event('input'));
}
// 
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
// 
//     https://www.apache.org/licenses/LICENSE-2.0
// 
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

