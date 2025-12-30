// structure.js - RIGHT DRAWER: Structure analysis

import { buildProofTree } from '../../../core/proofTree.js';
import { tokenize } from '../../../core/tokenizer.js';

export function initStructure() {
  const content = document.getElementById('structureContent');
  
  setupDrawerControls('structure');
  
  // Initial state
  content.innerHTML = '<p style="color: #858585; font-size: 12px; padding: 16px;">Structure analysis will appear here</p>';
  
  // Listen for structure analysis requests
  window.addEventListener('analyze-structure', (e) => {
    analyzeStructure(e.detail.text);
  });
  
  // Listen for English input changes
  const englishInput = document.getElementById('englishInput');
  if (englishInput) {
    englishInput.addEventListener('input', () => {
      const text = englishInput.value.trim();
      if (text) {
        analyzeStructure(text);
      }
    });
  }
}

function analyzeStructure(text) {
  const content = document.getElementById('structureContent');
  
  if (!text || text.length === 0) {
    content.innerHTML = '<p style="color: #858585; font-size: 12px; padding: 16px;">Write a proof to see its structure</p>';
    return;
  }
  
  try {
    // Tokenize and build proof tree
    const tokens = tokenize(text);
    const tree = buildProofTree(tokens);
    
    // Count different proof elements
    const assumptions = tree.nodes.filter(n => n.type === 'assumption').length;
    const claims = tree.nodes.filter(n => n.type === 'claim').length;
    const conclusions = tree.nodes.filter(n => n.type === 'conclusion').length;
    const depth = Math.max(...tree.nodes.map(n => n.depth || 0));
    
    content.innerHTML = `
      <div style="padding: 16px;">
        <div style="font-size: 12px; color: #858585; margin-bottom: 12px;">Proof Structure:</div>
        <div style="font-size: 11px; line-height: 1.6;">
          <div style="margin-bottom: 6px;">
            <span style="color: var(--color-assumptions);">●</span> 
            <span style="color: #d4d4d4;">Assumptions: ${assumptions}</span>
          </div>
          <div style="margin-bottom: 6px;">
            <span style="color: var(--color-lemmas);">●</span> 
            <span style="color: #d4d4d4;">Claims/Lemmas: ${claims}</span>
          </div>
          <div style="margin-bottom: 6px;">
            <span style="color: var(--color-structure);">●</span> 
            <span style="color: #d4d4d4;">Conclusions: ${conclusions}</span>
          </div>
          <div style="margin-bottom: 6px;">
            <span style="color: #858585;">●</span> 
            <span style="color: #d4d4d4;">Nesting Depth: ${depth}</span>
          </div>
          <div style="margin-bottom: 6px;">
            <span style="color: #858585;">●</span> 
            <span style="color: #d4d4d4;">Total Statements: ${tree.nodes.length}</span>
          </div>
        </div>
        
        <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid #333;">
          <div style="font-size: 11px; color: #858585; margin-bottom: 8px;">Proof Flow:</div>
          <div style="font-size: 10px; line-height: 1.8; color: #a0a0a0;">
            ${renderProofFlow(tree)}
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Structure analysis error:', err);
    content.innerHTML = `
      <div style="padding: 16px; color: #ef4444; font-size: 12px;">
        Error analyzing structure
      </div>
    `;
  }
}

function renderProofFlow(tree) {
  let html = '';
  
  tree.nodes.forEach(node => {
    const indent = '  '.repeat(node.depth || 0);
    const typeColor = getTypeColor(node.type);
    const preview = node.text.substring(0, 40) + (node.text.length > 40 ? '...' : '');
    
    html += `<div style="color: ${typeColor};">${indent}${escapeHtml(preview)}</div>`;
  });
  
  return html || '<span style="color: #666;">No structure detected</span>';
}

function getTypeColor(type) {
  const colors = {
    'assumption': 'var(--color-assumptions)',
    'claim': 'var(--color-lemmas)',
    'conclusion': 'var(--color-structure)',
    'theorem': 'var(--color-definitions)',
    'conditional': '#9ca3af',
    'case': '#fbbf24'
  };
  return colors[type] || '#858585';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function setupDrawerControls(drawerId) {
  const tab = document.querySelector(`.drawer-tab[data-drawer="${drawerId}"]`);
  const closeBtn = document.querySelector(`.drawer-close[data-drawer="${drawerId}"]`);
  
  if (tab) {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      toggleDrawer(drawerId);
    });
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      closeDrawer(drawerId);
    });
  }
}

function toggleDrawer(drawerId) {
  const drawer = document.getElementById(drawerId + 'Drawer');
  const tab = document.querySelector(`.drawer-tab[data-drawer="${drawerId}"]`);
  
  if (!drawer) return;
  
  const isCurrentlyOpen = drawer.classList.contains('open');
  
  document.querySelectorAll('.drawer-panel').forEach(d => d.classList.remove('open'));
  document.querySelectorAll('.drawer-tab').forEach(t => t.classList.remove('active'));
  
  if (!isCurrentlyOpen) {
    drawer.classList.add('open');
    if (tab) tab.classList.add('active');
  }
}

function closeDrawer(drawerId) {
  const drawer = document.getElementById(drawerId + 'Drawer');
  const tab = document.querySelector(`.drawer-tab[data-drawer="${drawerId}"]`);
  
  if (drawer) drawer.classList.remove('open');
  if (tab) tab.classList.remove('active');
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

