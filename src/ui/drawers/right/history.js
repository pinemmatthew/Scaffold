// history.js - RIGHT DRAWER: Proof history

export function initHistory() {
  const content = document.getElementById('historyContent');
  
  setupDrawerControls('history');
  
  // Initial state
  content.innerHTML = '<p style="color: #858585; font-size: 12px; padding: 16px;">Proof history will appear here</p>';
  
  // Listen for history updates
  window.addEventListener('proof-saved', (e) => {
    addHistoryEntry(e.detail);
  });
  
  // Load saved history
  loadHistory();
}

function loadHistory() {
  const content = document.getElementById('historyContent');
  const history = getHistoryFromStorage();
  
  if (history.length === 0) {
    content.innerHTML = '<p style="color: #858585; font-size: 12px; padding: 16px;">No proof history yet</p>';
    return;
  }
  
  renderHistory(history);
}

function addHistoryEntry(entry) {
  const history = getHistoryFromStorage();
  
  // Add new entry at the beginning
  history.unshift({
    timestamp: Date.now(),
    title: entry.title || 'Untitled Proof',
    preview: entry.text.substring(0, 100) + (entry.text.length > 100 ? '...' : ''),
    text: entry.text
  });
  
  // Keep only last 20 entries
  if (history.length > 20) {
    history.pop();
  }
  
  saveHistoryToStorage(history);
  renderHistory(history);
}

function renderHistory(history) {
  const content = document.getElementById('historyContent');
  
  let html = '<div style="padding: 8px;">';
  
  history.forEach((entry, index) => {
    const date = new Date(entry.timestamp);
    const timeStr = date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    html += `
      <div class="history-entry" data-index="${index}" style="
        padding: 12px;
        margin-bottom: 8px;
        background: #2a2a2a;
        border: 1px solid #333;
        border-radius: 4px;
        cursor: pointer;
        transition: all 0.2s;
      " onmouseover="this.style.borderColor='#0e639c'" onmouseout="this.style.borderColor='#333'">
        <div style="font-size: 12px; font-weight: 600; color: #d4d4d4; margin-bottom: 4px;">
          ${escapeHtml(entry.title)}
        </div>
        <div style="font-size: 10px; color: #858585; margin-bottom: 6px;">
          ${timeStr}
        </div>
        <div style="font-size: 11px; color: #a0a0a0; line-height: 1.4;">
          ${escapeHtml(entry.preview)}
        </div>
      </div>
    `;
  });
  
  html += '</div>';
  content.innerHTML = html;
  
  // Add click handlers
  content.querySelectorAll('.history-entry').forEach(el => {
    el.addEventListener('click', () => {
      const index = parseInt(el.dataset.index);
      loadHistoryEntry(history[index]);
    });
  });
}

function loadHistoryEntry(entry) {
  if (!confirm('Load this proof? Current work will be replaced.')) {
    return;
  }
  
  const englishInput = document.getElementById('englishInput');
  englishInput.value = entry.text;
  englishInput.dispatchEvent(new Event('input'));
  
  // Close history drawer
  closeDrawer('history');
}

function getHistoryFromStorage() {
  try {
    const stored = localStorage.getItem('proof-history');
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error('Failed to load history:', e);
    return [];
  }
}

function saveHistoryToStorage(history) {
  try {
    localStorage.setItem('proof-history', JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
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

