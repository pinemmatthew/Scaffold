// english-pane.js - Natural language editor

import { applySyntaxHighlighting } from '../../utils/syntax.js';
import { updateLineNumbers, renderIndentGuides } from '../../utils/indentation.js';

export function initEnglishPane() {
    const input = document.getElementById('englishInput');
    const syntaxOverlay = document.getElementById('englishSyntaxOverlay');
    const lineNumbers = document.getElementById('englishLineNumbers');
    
    if (!input || !syntaxOverlay || !lineNumbers) {
        console.error('English pane elements not found');
        return;
    }
    
    input.addEventListener('input', () => {
        updateSyntax();
        updateStats();
        updateLineNumbers('english');
        renderIndentGuides('english');
        
        clearTimeout(window.autosaveTimeout);
        window.autosaveTimeout = setTimeout(saveToLocalStorage, 2000);
    });
    
    input.addEventListener('scroll', () => {
        syntaxOverlay.scrollTop = input.scrollTop;
        lineNumbers.scrollTop = input.scrollTop;
    });
    
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = input.selectionStart;
            const end = input.selectionEnd;
            const text = input.value;
            
            input.value = text.substring(0, start) + '  ' + text.substring(end);
            input.selectionStart = input.selectionEnd = start + 2;
            input.dispatchEvent(new Event('input'));
        }
        
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('generateBtn').click();
        }
        
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            document.getElementById('saveBtn').click();
        }
    });
    
    function updateSyntax() {
        syntaxOverlay.innerHTML = applySyntaxHighlighting(input.value);
        syntaxOverlay.scrollTop = input.scrollTop;
    }
    
    function updateStats() {
        const text = input.value;
        const chars = text.length;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const currentLine = text.substring(0, input.selectionStart).split('\n').length;
        
        const lineCountEl = document.getElementById('lineCount');
        const charCountEl = document.getElementById('charCount');
        const wordCountEl = document.getElementById('wordCount');
        
        if (lineCountEl) lineCountEl.textContent = `Line ${currentLine}`;
        if (charCountEl) charCountEl.textContent = `${chars} chars`;
        if (wordCountEl) wordCountEl.textContent = `${words} words`;
    }
    
    function saveToLocalStorage() {
        localStorage.setItem('proof-autosave', JSON.stringify({
            content: input.value,
            timestamp: Date.now()
        }));
    }
    
    updateSyntax();
    updateStats();
    updateLineNumbers('english');
    renderIndentGuides('english');
}