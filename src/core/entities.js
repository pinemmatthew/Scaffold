// entities.js - CANONICAL entity extraction from natural language proofs

export function extractEntities(text) {
  const entities = {
    variables: new Set(),
    types: new Set(),
    predicates: new Set(),
    theorems: new Set(),
    assumptions: new Set()
  };
  
  // Extract variables (single letters, Greek letters, subscripted)
  const varPattern = /\b([a-z]|[α-ωΑ-Ω])\b/g;
  const matches = text.matchAll(varPattern);
  for (const match of matches) {
    entities.variables.add(match[1]);
  }
  
  // Extract type declarations
  const typePattern = /\b([a-z]+)\s+(?:is|are|be)\s+(even|odd|prime|natural|integer|real)/gi;
  const typeMatches = text.matchAll(typePattern);
  for (const match of typeMatches) {
    entities.types.add(match[2].toLowerCase());
  }
  
  // Extract predicates
  const predicatePattern = /\b(is|are|be|divides|equals|greater|less|subset)/gi;
  const predMatches = text.matchAll(predicatePattern);
  for (const match of predMatches) {
    entities.predicates.add(match[1].toLowerCase());
  }
  
  // Extract theorem references
  const theoremPattern = /\b(theorem|lemma|proposition|corollary)\s+([A-Z][a-zA-Z0-9]*)/gi;
  const thmMatches = text.matchAll(theoremPattern);
  for (const match of thmMatches) {
    entities.theorems.add(match[2]);
  }
  
  // Extract assumptions
  const assumptionPattern = /(?:assume|suppose|let)\s+([^.!?]+)/gi;
  const assumpMatches = text.matchAll(assumptionPattern);
  for (const match of assumpMatches) {
    entities.assumptions.add(match[1].trim());
  }
  
  return {
    variables: Array.from(entities.variables),
    types: Array.from(entities.types),
    predicates: Array.from(entities.predicates),
    theorems: Array.from(entities.theorems),
    assumptions: Array.from(entities.assumptions)
  };
}

export function getEntitiesByType(entities, type) {
  return entities[type] || [];
}

export function getVariables(text) {
  const entities = extractEntities(text);
  return entities.variables;
}

export function getTypes(text) {
  const entities = extractEntities(text);
  return entities.types;
}