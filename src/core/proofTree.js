// proofTree.js - CANONICAL proof tree construction and dependency analysis

export function buildProofTree(tokens) {
  const tree = {
    root: null,
    nodes: [],
    edges: []
  };
  
  let currentDepth = 0;
  let nodeId = 0;
  const stack = [];
  
  tokens.forEach((token, index) => {
    const node = {
      id: nodeId++,
      type: token.type,
      text: token.text,
      depth: currentDepth,
      children: [],
      parent: null
    };
    
    // Determine if this starts a new proof block
    if (isBlockStart(token)) {
      currentDepth++;
      stack.push(node);
    }
    
    // Set parent-child relationships
    if (stack.length > 0) {
      const parent = stack[stack.length - 1];
      node.parent = parent.id;
      parent.children.push(node.id);
      tree.edges.push({ from: parent.id, to: node.id });
    }
    
    tree.nodes.push(node);
    
    // Determine if this ends a proof block
    if (isBlockEnd(token)) {
      currentDepth = Math.max(0, currentDepth - 1);
      stack.pop();
    }
    
    // Set root if first node
    if (index === 0) {
      tree.root = node.id;
    }
  });
  
  return tree;
}

function isBlockStart(token) {
  const blockStartTypes = ['assumption', 'claim', 'case', 'proof_keyword'];
  if (blockStartTypes.includes(token.type)) {
    return true;
  }
  
  const lower = token.text.toLowerCase();
  return lower.startsWith('proof:') || 
         lower.startsWith('case ') || 
         lower.startsWith('base case') ||
         lower.startsWith('inductive step');
}

function isBlockEnd(token) {
  const blockEndTypes = ['conclusion'];
  if (blockEndTypes.includes(token.type)) {
    return true;
  }
  
  const lower = token.text.toLowerCase();
  return lower.includes('∎') || 
         lower.startsWith('therefore') || 
         lower.startsWith('thus') ||
         lower.startsWith('qed');
}

export function getProofPath(tree, nodeId) {
  const path = [];
  let currentId = nodeId;
  
  while (currentId !== null) {
    const node = tree.nodes.find(n => n.id === currentId);
    if (!node) break;
    
    path.unshift(node);
    currentId = node.parent;
  }
  
  return path;
}

export function getDependencyGraph(tree) {
  const graph = {
    nodes: tree.nodes.map(n => ({
      id: n.id,
      type: n.type,
      label: n.text.substring(0, 30) + (n.text.length > 30 ? '...' : '')
    })),
    edges: tree.edges
  };
  
  return graph;
}

export function getProofDepth(tree) {
  return Math.max(...tree.nodes.map(n => n.depth));
}

export function getNodesByType(tree, type) {
  return tree.nodes.filter(n => n.type === type);
}