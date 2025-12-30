// templates.js - LEFT DRAWER: Proof templates

const TEMPLATES = {
  basic: {
    title: 'Basic Proof',
    desc: 'Theorem with assumption and conclusion',
    content: `Theorem: [statement]

Proof:
  Assume [condition].
  Let [variable] be [type].
  Then [intermediate result].
  Therefore [conclusion]. ∎`
  },
  
  induction: {
    title: 'Proof by Induction',
    desc: 'Base case and inductive step',
    content: `Theorem: For all n ∈ ℕ, P(n) holds.

Proof by Induction:
  Base Case: Show P(0) holds.
    [Prove base case here]
  
  Inductive Step: Assume P(k) holds for some k ≥ 0.
    [State inductive hypothesis]
    Show P(k+1) holds.
    [Derive P(k+1) from P(k)]
  
  Therefore, by induction, P(n) holds for all n ∈ ℕ. ∎`
  },
  
  contradiction: {
    title: 'Proof by Contradiction',
    desc: 'Assume negation, derive contradiction',
    content: `Theorem: [statement]

Proof by Contradiction:
  Assume, for the sake of contradiction, that [negation of statement].
  
  [Derive consequences]
  
  This implies [contradiction].
  
  This contradicts [known fact or assumption].
  
  Therefore, our assumption was false, and [statement] holds. ∎`
  },
  
  cases: {
    title: 'Proof by Cases',
    desc: 'Multiple case analysis',
    content: `Theorem: [statement]

Proof by Cases:
  Case 1: Assume [condition 1].
    [Prove statement under condition 1]
  
  Case 2: Assume [condition 2].
    [Prove statement under condition 2]
  
  Since [all cases exhaustive], the theorem holds in all cases. ∎`
  },
  
  existence: {
    title: 'Existence Proof',
    desc: 'There exists x such that P(x)',
    content: `Theorem: There exists x such that P(x).

Proof:
  Let x = [specific value or construction].
  
  We show P(x) holds:
    [Verify P(x)]
  
  Therefore, there exists x such that P(x). ∎`
  },
  
  uniqueness: {
    title: 'Uniqueness Proof',
    desc: 'Prove existence and uniqueness',
    content: `Theorem: There exists a unique x such that P(x).

Proof:
  Existence: Let x = [specific value].
    [Show P(x) holds]
  
  Uniqueness: Suppose x and y both satisfy P.
    [Show x = y]
  
  Therefore, there exists a unique x such that P(x). ∎`
  }
};

export function initTemplates() {
  const content = document.getElementById('templatesContent');
  const templatesBtn = document.getElementById('templatesBtn');
  const sidebar = document.getElementById('templateSidebar');
  
  // Render template list
  content.innerHTML = renderTemplateList();
  
  // Toggle sidebar
  templatesBtn.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');
    templatesBtn.classList.toggle('active', isOpen);
    
    if (isOpen) {
      document.getElementById('symbolSidebar').classList.remove('open');
      document.getElementById('symbolsBtn').classList.remove('active');
    }
  });
  
  // Template click handlers
  content.addEventListener('click', (e) => {
    const item = e.target.closest('.template-item');
    if (item) {
      insertTemplate(item.dataset.template);
    }
  });
}

function renderTemplateList() {
  let html = '<div class="template-list">';
  
  for (const [key, template] of Object.entries(TEMPLATES)) {
    html += `
      <button class="template-item" data-template="${key}">
        <div class="template-title">${template.title}</div>
        <div class="template-desc">${template.desc}</div>
      </button>
    `;
  }
  
  html += '</div>';
  return html;
}

function insertTemplate(templateKey) {
  const template = TEMPLATES[templateKey];
  if (!template) return;
  
  const input = document.getElementById('englishInput');
  const start = input.selectionStart;
  const text = input.value;
  
  input.value = text.substring(0, start) + template.content + text.substring(start);
  input.selectionStart = input.selectionEnd = start + template.content.length;
  input.focus();
  input.dispatchEvent(new Event('input'));
}// Copyright 2025 Beast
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

