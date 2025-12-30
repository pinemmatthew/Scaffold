// commands/generate.rs - CANONICAL Lean generation bridge

use serde::{Deserialize, Serialize};
use crate::commands::validate::{validate_lean_code, ValidationResult};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GenerateLeanRequest {
    pub text: String,
    pub validate: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GenerateLeanResponse {
    pub ok: bool,
    pub lean: Option<String>,
    pub error: Option<String>,
    pub validation: Option<ValidationResult>,
    pub metadata: Option<GenerationMetadata>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GenerationMetadata {
    pub token_count: usize,
    pub line_count: usize,
    pub assumption_count: usize,
    pub conclusion_count: usize,
    pub has_theorem: bool,
}

#[derive(Debug, Clone)]
struct Token {
    text: String,
    token_type: TokenType,
    line_number: usize,
    entities: EntityInfo,
}

#[derive(Debug, Clone, PartialEq)]
enum TokenType {
    Assumption,
    Conclusion,
    Claim,
    Conditional,
    Theorem,
    Lemma,
    ProofKeyword,
    Case,
    Statement,
}

impl TokenType {
    fn as_str(&self) -> &str {
        match self {
            TokenType::Assumption => "assumption",
            TokenType::Conclusion => "conclusion",
            TokenType::Claim => "claim",
            TokenType::Conditional => "conditional",
            TokenType::Theorem => "theorem",
            TokenType::Lemma => "lemma",
            TokenType::ProofKeyword => "proof_keyword",
            TokenType::Case => "case",
            TokenType::Statement => "statement",
        }
    }
}

#[derive(Debug, Clone)]
struct EntityInfo {
    variables: Vec<String>,
    predicates: Vec<String>,
}

#[tauri::command]
pub async fn generate_lean(text: String, validate: bool) -> Result<GenerateLeanResponse, String> {
    log::info!("=== LEAN GENERATION REQUEST ===");
    log::info!("Text length: {} characters", text.len());
    log::info!("Validation requested: {}", validate);
    
    if text.trim().is_empty() {
        log::warn!("Empty text provided");
        return Ok(GenerateLeanResponse {
            ok: false,
            lean: None,
            error: Some("No text provided".to_string()),
            validation: None,
            metadata: None,
        });
    }
    
    // Tokenize the input text
    log::info!("Step 1: Tokenizing text...");
    let tokens = tokenize_text(&text);
    log::info!("Tokenized into {} tokens", tokens.len());
    
    for (i, token) in tokens.iter().enumerate() {
        log::debug!("Token {}: {:?} - {}", i, token.token_type, 
                   if token.text.len() > 50 { 
                       format!("{}...", &token.text[..50]) 
                   } else { 
                       token.text.clone() 
                   });
    }
    
    // Generate metadata
    let metadata = generate_metadata(&tokens);
    log::info!("Metadata: {} assumptions, {} conclusions", 
               metadata.assumption_count, metadata.conclusion_count);
    
    // Generate Lean code
    log::info!("Step 2: Generating Lean code...");
    let lean_code = generate_lean_code(&tokens);
    log::info!("Generated {} lines of Lean code", lean_code.lines().count());
    
    let mut response = GenerateLeanResponse {
        ok: true,
        lean: Some(lean_code.clone()),
        error: None,
        validation: None,
        metadata: Some(metadata),
    };
    
    // Validate if requested
    if validate {
        log::info!("Step 3: Validating Lean code...");
        let validation_result = validate_lean_code(&lean_code).await;
        log::info!("Validation result: ok={}", validation_result.ok);
        
        if !validation_result.ok {
            if let Some(ref error) = validation_result.error {
                log::warn!("Validation error: {}", error);
            }
            if let Some(ref stderr) = validation_result.stderr {
                log::warn!("Validation stderr: {}", stderr);
            }
        }
        
        response.validation = Some(validation_result);
    }
    
    log::info!("=== GENERATION COMPLETE ===");
    Ok(response)
}

fn tokenize_text(text: &str) -> Vec<Token> {
    let mut tokens = Vec::new();
    let mut line_number = 1;
    
    let lines: Vec<&str> = text.lines().collect();
    
    for line in lines {
        let line_trimmed = line.trim();
        
        if line_trimmed.is_empty() {
            line_number += 1;
            continue;
        }
        
        let sentences: Vec<&str> = line_trimmed
            .split(|c| c == '.' || c == '!' || c == '?')
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
            .collect();
        
        for sentence in sentences {
            if sentence.is_empty() {
                continue;
            }
            
            let token_type = classify_sentence(sentence);
            let entities = extract_entities(sentence);
            
            tokens.push(Token {
                text: sentence.to_string(),
                token_type,
                line_number,
                entities,
            });
        }
        
        line_number += 1;
    }
    
    tokens
}

fn classify_sentence(sentence: &str) -> TokenType {
    let lower = sentence.to_lowercase();
    
    if lower.starts_with("theorem") {
        return TokenType::Theorem;
    }
    if lower.starts_with("lemma") || lower.starts_with("proposition") || lower.starts_with("corollary") {
        return TokenType::Lemma;
    }
    
    if lower.starts_with("proof") || lower.starts_with("proof:") {
        return TokenType::ProofKeyword;
    }
    if lower.starts_with("base case") || lower.starts_with("inductive step") {
        return TokenType::ProofKeyword;
    }
    
    if lower.starts_with("assume") || lower.starts_with("suppose") {
        return TokenType::Assumption;
    }
    if lower.starts_with("let ") && (lower.contains(" be ") || lower.contains(" = ")) {
        return TokenType::Assumption;
    }
    if lower.starts_with("given") || lower.starts_with("for all") || lower.starts_with("for each") {
        return TokenType::Assumption;
    }
    
    if lower.starts_with("therefore") || lower.starts_with("thus") || lower.starts_with("hence") {
        return TokenType::Conclusion;
    }
    if lower.starts_with("so ") || lower.starts_with("consequently") {
        return TokenType::Conclusion;
    }
    if lower.contains("∎") || lower.contains("qed") || lower.ends_with("qed") {
        return TokenType::Conclusion;
    }
    
    if lower.starts_with("claim") || lower.starts_with("we claim") {
        return TokenType::Claim;
    }
    if lower.starts_with("have") || lower.starts_with("we have") {
        return TokenType::Claim;
    }
    if lower.starts_with("note that") || lower.starts_with("observe that") {
        return TokenType::Claim;
    }
    
    if lower.contains("if ") && lower.contains(" then ") {
        return TokenType::Conditional;
    }
    
    if lower.starts_with("case ") || lower.contains("case:") {
        return TokenType::Case;
    }
    if lower.starts_with("subcase") {
        return TokenType::Case;
    }
    
    TokenType::Statement
}

fn extract_entities(sentence: &str) -> EntityInfo {
    let mut variables = Vec::new();
    let mut predicates = Vec::new();
    
    if let Some(captures) = regex::Regex::new(r"let\s+(\w+)\s*[=:]")
        .ok()
        .and_then(|re| re.captures(sentence))
    {
        if let Some(var) = captures.get(1) {
            variables.push(var.as_str().to_string());
        }
    }
    
    let predicate_keywords = [
        "is even", "is odd", "is prime", "is positive", "is negative",
        "divides", "equals", "greater than", "less than",
        "is element of", "is subset of", "is empty"
    ];
    
    for keyword in &predicate_keywords {
        if sentence.to_lowercase().contains(keyword) {
            predicates.push(keyword.to_string());
        }
    }
    
    EntityInfo {
        variables,
        predicates,
    }
}

fn generate_metadata(tokens: &[Token]) -> GenerationMetadata {
    let mut assumption_count = 0;
    let mut conclusion_count = 0;
    let mut has_theorem = false;
    
    for token in tokens {
        match token.token_type {
            TokenType::Assumption => assumption_count += 1,
            TokenType::Conclusion => conclusion_count += 1,
            TokenType::Theorem | TokenType::Lemma => has_theorem = true,
            _ => {}
        }
    }
    
    GenerationMetadata {
        token_count: tokens.len(),
        line_count: tokens.last().map(|t| t.line_number).unwrap_or(0),
        assumption_count,
        conclusion_count,
        has_theorem,
    }
}

fn generate_lean_code(tokens: &[Token]) -> String {
    let mut lean_code = String::new();
    
    lean_code.push_str("-- Auto-generated Lean 4 proof\n");
    lean_code.push_str("-- Generated by Proof Editor\n\n");
    
    let has_theorem = tokens.iter().any(|t| 
        matches!(t.token_type, TokenType::Theorem | TokenType::Lemma)
    );
    
    if has_theorem {
        if let Some(theorem_token) = tokens.iter().find(|t| 
            matches!(t.token_type, TokenType::Theorem | TokenType::Lemma)
        ) {
            let theorem_name = extract_theorem_name(&theorem_token.text)
                .unwrap_or_else(|| "user_theorem".to_string());
            
            lean_code.push_str(&format!("theorem {} : True := by\n", theorem_name));
        } else {
            lean_code.push_str("theorem user_theorem : True := by\n");
        }
    } else {
        lean_code.push_str("example : True := by\n");
    }
    
    let mut depth = 0;
    let mut needs_trivial = true;
    
    for token in tokens {
        if matches!(token.token_type, TokenType::Theorem | TokenType::Lemma) {
            continue;
        }
        
        let indent = "  ".repeat(depth + 1);
        
        lean_code.push_str(&format!("{}-- {}\n", indent, token.text));
        
        match token.token_type {
            TokenType::Assumption => {
                lean_code.push_str(&format!("{}intro\n", indent));
                needs_trivial = true;
            }
            
            TokenType::Conclusion => {
                lean_code.push_str(&format!("{}trivial\n", indent));
                needs_trivial = false;
            }
            
            TokenType::Conditional => {
                lean_code.push_str(&format!("{}intro h\n", indent));
                needs_trivial = true;
            }
            
            TokenType::Claim => {
                lean_code.push_str(&format!("{}have : True := trivial\n", indent));
                needs_trivial = true;
            }
            
            TokenType::Case => {
                lean_code.push_str(&format!("{}· -- Case analysis\n", indent));
                depth += 1;
                needs_trivial = true;
            }
            
            TokenType::ProofKeyword => {
                needs_trivial = true;
            }
            
            TokenType::Statement => {
                needs_trivial = true;
            }
            
            _ => {}
        }
    }
    
    if needs_trivial {
        let indent = "  ".repeat(depth + 1);
        lean_code.push_str(&format!("{}trivial\n", indent));
    }
    
    lean_code.push_str("\n-- End of proof\n");
    
    lean_code
}

fn extract_theorem_name(text: &str) -> Option<String> {
    let pattern = regex::Regex::new(r"(?i)^(?:theorem|lemma|proposition)\s+([a-zA-Z_][a-zA-Z0-9_]*)")
        .ok()?;
    
    pattern.captures(text)
        .and_then(|caps| caps.get(1))
        .map(|m| m.as_str().to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_classify_assumption() {
        assert!(matches!(
            classify_sentence("Assume n is even"),
            TokenType::Assumption
        ));
    }
    
    #[test]
    fn test_classify_conclusion() {
        assert!(matches!(
            classify_sentence("Therefore n² is even"),
            TokenType::Conclusion
        ));
    }
}