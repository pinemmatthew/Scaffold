// indentation.js - Line numbers and indent guides

export function updateLineNumbers(paneType) {
    const textarea = document.getElementById(paneType === 'english' ? 'englishInput' : 'leanOutput');
    const container = document.getElementById(paneType === 'english' ? 'englishLineNumbers' : 'leanLineNumbers');
    
    if (!textarea || !container) return;
    
    const lines = textarea.value.split('\n');
    container.innerHTML = '';
    
    for (let i = 1; i <= lines.length; i++) {
        const div = document.createElement('div');
        div.textContent = i;
        container.appendChild(div);
    }
}

export function renderIndentGuides(paneType) {
    const textarea = document.getElementById(paneType === 'english' ? 'englishInput' : 'leanOutput');
    const container = document.getElementById(paneType === 'english' ? 'englishIndentLayer' : 'leanIndentLayer');
    
    if (!textarea || !container) return;
    
    const lines = textarea.value.split('\n');
    container.innerHTML = '';
    
    const isBlockStart = paneType === 'english' 
        ? line => /^(proof:|case\s|subcase\s|assume\s|suppose\s|let\s)/i.test(line.trim())
        : line => /^(by\s|cases\s|match\s|intro\s|have\s|\||·)/.test(line.trim());
        
    const isBlockEnd = paneType === 'english'
        ? line => /^(therefore|thus|hence|∎|qed)/i.test(line.trim()) || line.trim() === ''
        : line => /^(done|qed|end)/.test(line.trim()) || line.trim() === '';
    
    let depth = 0;
    const depthStack = [];
    const lineHeight = paneType === 'english' ? '25.2px' : '20.8px';
    
    lines.forEach((line) => {
        const trimmed = line.trim();
        
        if (isBlockStart(trimmed)) {
            depthStack.push(depth);
            depth++;
        }
        
        const row = document.createElement('div');
        row.className = 'indent-row';
        row.style.height = lineHeight;
        
        for (let i = 0; i < depth; i++) {
            const guide = document.createElement('span');
            guide.className = 'indent-guide';
            row.appendChild(guide);
        }
        
        container.appendChild(row);
        
        if (isBlockEnd(trimmed) && depthStack.length > 0) {
            depth = depthStack.pop();
        }
    });
}