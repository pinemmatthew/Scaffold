// lean-pane.js - Lean 4 output editor

import { applySyntaxHighlighting } from '../../utils/syntax.js';
import { updateLineNumbers, renderIndentGuides } from '../../utils/indentation.js';

export function initLeanPane() {
    const output = document.getElementById('leanOutput');
    const syntaxOverlay = document.getElementById('leanSyntaxOverlay');
    const lineNumbers = document.getElementById('leanLineNumbers');
    const copyBtn = document.getElementById('copyBtn');
    const formatBtn = document.getElementById('formatBtn');
    
    if (!output || !syntaxOverlay || !lineNumbers) {
        console.error('Lean pane elements not found');
        return;
    }
    
    output.addEventListener('input', () => {
        updateSyntax();
        updateLineNumbers('lean');
        renderIndentGuides('lean');
    });
    
    output.addEventListener('scroll', () => {
        syntaxOverlay.scrollTop = output.scrollTop;
        lineNumbers.scrollTop = output.scrollTop;
    });
    
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const text = output.value;
            
            if (!text || text.includes('will appear here')) {
                return;
            }
            
            try {
                await navigator.clipboard.writeText(text);
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
            } catch (err) {
                console.error('Copy failed:', err);
                output.select();
                try {
                    document.execCommand('copy');
                    copyBtn.textContent = 'Copied!';
                    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
                } catch (e) {
                    alert('Failed to copy');
                }
            }
        });
    }
    
    if (formatBtn) {
        formatBtn.addEventListener('click', () => {
            const text = output.value;
            
            if (!text || text.includes('will appear here')) {
                return;
            }
            
            const lines = text.split('\n');
            let formatted = '';
            let indentLevel = 0;
            
            lines.forEach(line => {
                const trimmed = line.trim();
                
                if (trimmed === 'end' || trimmed === 'done' || trimmed === 'qed') {
                    indentLevel = Math.max(0, indentLevel - 1);
                }
                
                formatted += '  '.repeat(indentLevel) + trimmed + '\n';
                
                if (trimmed.endsWith(':=') || trimmed.endsWith('by') || 
                    trimmed.includes('have') || trimmed.includes('show')) {
                    indentLevel++;
                }
            });
            
            output.value = formatted;
            output.dispatchEvent(new Event('input'));
        });
    }
    
    function updateSyntax() {
        syntaxOverlay.innerHTML = applySyntaxHighlighting(output.value);
        syntaxOverlay.scrollTop = output.scrollTop;
    }
    
    updateSyntax();
    updateLineNumbers('lean');
    renderIndentGuides('lean');
}