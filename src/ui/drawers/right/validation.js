/// validation.js - RIGHT DRAWER: Validation results (CANONICAL)

export function initValidation() {
  const content = document.getElementById('validationContent');
  
  // Listen for validation results
  window.addEventListener('validation-result', (e) => {
    displayValidation(e.detail);
    openDrawer('validation');
  });
  
  setupDrawerControls('validation');
  
  // Initial state
  content.innerHTML = '<p style="color: #858585; font-size: 12px; padding: 16px;">Validation results will appear here</p>';
}

function displayValidation(validation) {
  const content = document.getElementById('validationContent');
  
  if (validation.ok) {
    content.innerHTML = `
      <div style="padding: 16px; color: #10b981;">
        <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px;">✓ Validation Passed</div>
        <div style="font-size: 12px; color: #858585;">Proof is mathematically sound!</div>
      </div>
    `;
  } else {
    const errorText = validation.stderr || validation.error || 'Unknown error';
    const div = document.createElement('div');
    div.textContent = errorText;
    const escapedError = div.innerHTML;
    
    content.innerHTML = `
      <div style="padding: 16px; color: #ef4444;">
        <div style="font-size: 14px; font-weight: 600; margin-bottom: 8px;">✗ Validation Failed</div>
        <div style="font-size: 12px; color: #858585; font-family: monospace; white-space: pre-wrap;">${escapedError}</div>
      </div>
    `;
  }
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
  
  // Close all drawers
  document.querySelectorAll('.drawer-panel').forEach(d => d.classList.remove('open'));
  document.querySelectorAll('.drawer-tab').forEach(t => t.classList.remove('active'));
  
  // Open clicked drawer if it wasn't open
  if (!isCurrentlyOpen) {
    drawer.classList.add('open');
    if (tab) tab.classList.add('active');
  }
}

function openDrawer(drawerId) {
  const drawer = document.getElementById(drawerId + 'Drawer');
  const tab = document.querySelector(`.drawer-tab[data-drawer="${drawerId}"]`);
  
  // Close all drawers first
  document.querySelectorAll('.drawer-panel').forEach(d => d.classList.remove('open'));
  document.querySelectorAll('.drawer-tab').forEach(t => t.classList.remove('active'));
  
  // Open specified drawer
  if (drawer) drawer.classList.add('open');
  if (tab) tab.classList.add('active');
}

function closeDrawer(drawerId) {
  const drawer = document.getElementById(drawerId + 'Drawer');
  const tab = document.querySelector(`.drawer-tab[data-drawer="${drawerId}"]`);
  
  if (drawer) drawer.classList.remove('open');
  if (tab) tab.classList.remove('active');
} 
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

