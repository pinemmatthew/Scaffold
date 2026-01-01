// app.js - Canonical wiring only (NO new logic)

import Split from 'split.js';

let invoke;

async function waitForTauri() {
    while (!window.__TAURI__) {
        await new Promise(resolve => setTimeout(resolve, 50));
    }
    invoke = window.__TAURI__.core.invoke;
    console.log('Tauri v2 API loaded');
}

// Import existing modules
import { initSymbols } from './drawers/left/symbols.js';
import { initTemplates } from './drawers/left/templates.js';
import { initStructure } from './drawers/right/structure.js';
import { initValidation } from './drawers/right/validation.js';
import { initHistory } from './drawers/right/history.js';
import { initEnglishPane } from './editor/english-pane.js';
import { initLeanPane } from './editor/lean-pane.js';

async function initApp() {
    console.log('Initializing Proof Editor...');
    
    await waitForTauri();
    
    // Initialize modules
    initSymbols();
    initTemplates();
    initStructure();
    initValidation();
    initHistory();
    initEnglishPane();
    initLeanPane();
    
    // Wire UI
    setupTitlebar();
    setupActivityBar();
    setupSidebars();
    setupDrawers();
    setupSplitView();
    setupTheme();
    loadAutosave();
    
    console.log('Proof Editor initialized');
}

function setupTitlebar() {
    // VERIFICATION LOGS - Remove after confirming IDs work
    console.log("=== ID VERIFICATION ===");
    console.log("englishInput?", !!document.getElementById('englishInput'));
    console.log("leanOutput?", !!document.getElementById('leanOutput'));
    console.log("validateCheck?", !!document.getElementById('validateCheck'));
    console.log("themeBtn?", !!document.getElementById('themeBtn'));
    console.log("generateBtn?", !!document.getElementById('generateBtn'));
    console.log("clearBtn?", !!document.getElementById('clearBtn'));
    console.log("saveBtn?", !!document.getElementById('saveBtn'));
    console.log("symbolsBtn?", !!document.getElementById('symbolsBtn'));
    console.log("templatesBtn?", !!document.getElementById('templatesBtn'));
    console.log("symbolSidebar?", !!document.getElementById('symbolSidebar'));
    console.log("templateSidebar?", !!document.getElementById('templateSidebar'));
    console.log("structureDrawer?", !!document.getElementById('structureDrawer'));
    console.log("historyDrawer?", !!document.getElementById('historyDrawer'));
    console.log("validationDrawer?", !!document.getElementById('validationDrawer'));
    console.log("englishPane?", !!document.getElementById('englishPane'));
    console.log("leanPane?", !!document.getElementById('leanPane'));
    console.log("======================");
    
    document.getElementById('generateBtn').addEventListener('click', handleGenerate);
    document.getElementById('clearBtn').addEventListener('click', handleClear);
    document.getElementById('saveBtn').addEventListener('click', handleSave);
}

function setupActivityBar() {
    document.querySelectorAll('.activity-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const sidebarId = btn.dataset.sidebar;
            toggleSidebar(sidebarId);
        });
    });
}

function toggleSidebar(sidebarId) {
    const sidebar = document.getElementById(sidebarId);
    const allSidebars = document.querySelectorAll('.sidebar');
    const allBtns = document.querySelectorAll('.activity-btn');
    
    const isOpen = sidebar.classList.contains('open');
    
    // Close all
    allSidebars.forEach(s => s.classList.remove('open'));
    allBtns.forEach(b => b.classList.remove('active'));
    
    // Toggle clicked
    if (!isOpen) {
        sidebar.classList.add('open');
        const btn = document.querySelector(`[data-sidebar="${sidebarId}"]`);
        if (btn) btn.classList.add('active');
    }
}

function setupSidebars() {
    document.querySelectorAll('.sidebar-close').forEach(btn => {
        btn.addEventListener('click', () => {
            const sidebar = btn.closest('.sidebar');
            sidebar.classList.remove('open');
            document.querySelectorAll('.activity-btn').forEach(b => b.classList.remove('active'));
        });
    });
}

function setupDrawers() {
    document.querySelectorAll('.drawer-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const drawerId = tab.dataset.drawer;
            toggleDrawer(drawerId);
        });
    });
    
    document.querySelectorAll('.drawer-close').forEach(btn => {
        btn.addEventListener('click', () => {
            const drawer = btn.closest('.drawer-panel');
            drawer.classList.remove('open');
            document.querySelectorAll('.drawer-tab').forEach(t => t.classList.remove('active'));
        });
    });
}

function toggleDrawer(drawerId) {
    const drawer = document.getElementById(drawerId);
    const tab = document.querySelector(`[data-drawer="${drawerId}"]`);
    const allDrawers = document.querySelectorAll('.drawer-panel');
    const allTabs = document.querySelectorAll('.drawer-tab');
    
    const isOpen = drawer.classList.contains('open');
    
    // Close all
    allDrawers.forEach(d => d.classList.remove('open'));
    allTabs.forEach(t => t.classList.remove('active'));
    
    // Toggle clicked
    if (!isOpen) {
        drawer.classList.add('open');
        if (tab) tab.classList.add('active');
    }
}

function setupSplitView() {
    const a = document.getElementById('englishPane');
    const b = document.getElementById('leanPane');
    
    if (!a || !b) {
        console.warn('Split panes not found');
        return;
    }
    
    Split(['#englishPane', '#leanPane'], {
        sizes: [55, 45],
        minSize: 240,
        gutterSize: 8,
        cursor: 'col-resize'
    });
    console.log('Split.js initialized');
}

function setupTheme() {
    const themeBtn = document.getElementById('themeBtn');
    const savedTheme = localStorage.getItem('theme') || 'dark';
    
    // Apply saved theme
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
    
    // Toggle theme (icon stays static)
    themeBtn.addEventListener('click', () => {
        const isLight = document.body.classList.toggle('light-theme');
        localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
}

function loadAutosave() {
    try {
        const saved = localStorage.getItem('proof-autosave');
        if (saved) {
            const data = JSON.parse(saved);
            const age = Date.now() - data.timestamp;
            
            if (age < 24 * 60 * 60 * 1000) {
                document.getElementById('englishInput').value = data.content;
                document.getElementById('englishInput').dispatchEvent(new Event('input'));
                console.log('Autosave restored');
            }
        }
    } catch (e) {
        console.error('Failed to load autosave:', e);
    }
}

async function handleGenerate() {
    const input = document.getElementById('englishInput');
    const output = document.getElementById('leanOutput');
    const validateCheck = document.getElementById('validateCheck');
    const generateBtn = document.getElementById('generateBtn');
    
    const text = input.value.trim();
    
    if (!text) {
        alert('Please write a proof first!');
        return;
    }
    
    generateBtn.disabled = true;
    generateBtn.textContent = 'Generating...';
    
    try {
        const result = await invoke('generate_lean', {
            text: text,
            validate: validateCheck.checked
        });
        
        if (result.ok && result.lean) {
            output.value = result.lean;
            output.dispatchEvent(new Event('input'));
            
            if (result.validation) {
                window.dispatchEvent(new CustomEvent('validation-result', {
                    detail: result.validation
                }));
            }
            
            console.log('✓ Generation successful');
        } else {
            alert('Generation failed: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Generation error:', error);
        alert('Error: ' + error);
    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate';
    }
}

function handleClear() {
    if (confirm('Clear all content?')) {
        document.getElementById('englishInput').value = '';
        document.getElementById('leanOutput').value = '';
        document.getElementById('englishInput').dispatchEvent(new Event('input'));
    }
}

async function handleSave() {
    const input = document.getElementById('englishInput');
    const text = input.value.trim();
    
    if (!text) {
        alert('Nothing to save!');
        return;
    }
    
    try {
        const result = await invoke('save_file_dialog', {
            content: text,
            defaultName: 'proof.txt'
        });
        
        if (result.success) {
            console.log('✓ File saved:', result.file_path);
            
            window.dispatchEvent(new CustomEvent('proof-saved', {
                detail: { title: 'Saved Proof', text: text }
            }));
        } else if (result.error && !result.error.includes('cancelled')) {
            alert('Save failed: ' + result.error);
        }
    } catch (error) {
        console.error('Save error:', error);
        alert('Error: ' + error);
    }
}

// Wait for DOM to be ready
window.addEventListener('DOMContentLoaded', () => {
    initApp().catch(error => {
        console.error('Failed to initialize:', error);
        alert('Failed to initialize: ' + error);
    });
});