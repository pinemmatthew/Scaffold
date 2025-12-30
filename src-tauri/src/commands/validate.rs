// commands/validate.rs - CANONICAL Lean 4 validation

use serde::{Deserialize, Serialize};
use std::fs;
use std::process::Command;
use std::time::SystemTime;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValidateRequest {
    pub lean_code: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ValidationResult {
    pub ok: bool,
    pub stdout: Option<String>,
    pub stderr: Option<String>,
    pub error: Option<String>,
    pub duration_ms: Option<u64>,
    pub temp_file: Option<String>,
}

pub async fn validate_lean_code(lean_code: &str) -> ValidationResult {
    log::info!("=== LEAN VALIDATION START ===");
    log::info!("Code length: {} characters", lean_code.len());
    log::info!("Code lines: {}", lean_code.lines().count());
    
    let start_time = SystemTime::now();
    
    // Create temporary directory for Lean files
    let temp_dir = std::env::temp_dir();
    let timestamp = SystemTime::now()
        .duration_since(SystemTime::UNIX_EPOCH)
        .unwrap()
        .as_secs();
    
    let temp_file = temp_dir.join(format!("proof_{}.lean", timestamp));
    
    log::info!("Writing to temp file: {:?}", temp_file);
    
    // Write Lean code to temporary file
    if let Err(e) = fs::write(&temp_file, lean_code) {
        log::error!("Failed to write temp file: {}", e);
        return ValidationResult {
            ok: false,
            stdout: None,
            stderr: None,
            error: Some(format!("Failed to write temp file: {}", e)),
            duration_ms: None,
            temp_file: Some(temp_file.to_string_lossy().to_string()),
        };
    }
    
    log::info!("Temp file written successfully");
    
    // Check if Lean is installed
    if !crate::lean::runner::check_lean_installed() {
        log::error!("Lean 4 compiler not found in PATH");
        let _ = fs::remove_file(&temp_file);
        return ValidationResult {
            ok: false,
            stdout: None,
            stderr: None,
            error: Some(
                "Lean 4 compiler not found. Please install Lean 4 from https://leanprover.github.io/lean4/doc/setup.html".to_string()
            ),
            duration_ms: None,
            temp_file: Some(temp_file.to_string_lossy().to_string()),
        };
    }
    
    log::info!("Running Lean compiler...");
    log::debug!("Command: lean {}", temp_file.display());
    
    // Run Lean compiler
    let output = Command::new("lean")
        .arg(&temp_file)
        .output();
    
    // Calculate duration
    let duration = start_time.elapsed().ok().map(|d| d.as_millis() as u64);
    
    // Clean up temp file
    if let Err(e) = fs::remove_file(&temp_file) {
        log::warn!("Failed to clean up temp file: {}", e);
    }
    
    match output {
        Ok(output) => {
            let stdout = String::from_utf8_lossy(&output.stdout).to_string();
            let stderr = String::from_utf8_lossy(&output.stderr).to_string();
            
            log::info!("Lean compiler exit status: {}", output.status);
            log::debug!("Lean stdout ({} bytes): {}", stdout.len(), 
                       if stdout.len() > 200 { format!("{}...", &stdout[..200]) } else { stdout.clone() });
            log::debug!("Lean stderr ({} bytes): {}", stderr.len(),
                       if stderr.len() > 200 { format!("{}...", &stderr[..200]) } else { stderr.clone() });
            
            if output.status.success() {
                log::info!("✓ Validation PASSED");
                ValidationResult {
                    ok: true,
                    stdout: Some(stdout),
                    stderr: Some(stderr),
                    error: None,
                    duration_ms: duration,
                    temp_file: Some(temp_file.to_string_lossy().to_string()),
                }
            } else {
                log::warn!("✗ Validation FAILED");
                
                // Parse error messages for better user feedback
                let error_summary = parse_lean_errors(&stderr);
                
                ValidationResult {
                    ok: false,
                    stdout: Some(stdout),
                    stderr: Some(stderr),
                    error: Some(error_summary),
                    duration_ms: duration,
                    temp_file: Some(temp_file.to_string_lossy().to_string()),
                }
            }
        }
        Err(e) => {
            log::error!("Failed to execute Lean compiler: {}", e);
            ValidationResult {
                ok: false,
                stdout: None,
                stderr: None,
                error: Some(format!(
                    "Failed to execute Lean compiler: {}. Ensure Lean 4 is installed and in PATH.",
                    e
                )),
                duration_ms: duration,
                temp_file: Some(temp_file.to_string_lossy().to_string()),
            }
        }
    }
}

fn parse_lean_errors(stderr: &str) -> String {
    // Extract the most relevant error information
    let lines: Vec<&str> = stderr.lines().collect();
    
    if lines.is_empty() {
        return "Validation failed with no error message".to_string();
    }
    
    // Look for error markers
    let error_lines: Vec<&str> = lines.iter()
        .filter(|line| {
            line.contains("error:") || 
            line.contains("warning:") ||
            line.contains("unsolved goals") ||
            line.contains("type mismatch")
        })
        .copied()
        .collect();
    
    if !error_lines.is_empty() {
        // Return first few error lines
        error_lines.iter()
            .take(5)
            .map(|s| s.to_string())
            .collect::<Vec<_>>()
            .join("\n")
    } else {
        // Return first few lines of stderr
        lines.iter()
            .take(10)
            .map(|s| s.to_string())
            .collect::<Vec<_>>()
            .join("\n")
    }
}

#[tauri::command]
pub async fn validate_lean(lean_code: String) -> Result<ValidationResult, String> {
    log::info!("Validate command called");
    Ok(validate_lean_code(&lean_code).await)
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[tokio::test]
    async fn test_validate_simple_proof() {
        let code = r#"
theorem simple : True := by
  trivial
"#;
        
        let result = validate_lean_code(code).await;
        
        // This test will only pass if Lean 4 is installed
        if crate::lean::runner::check_lean_installed() {
            assert!(result.ok, "Simple proof should validate");
        }
    }
    
    #[test]
    fn test_parse_lean_errors() {
        let stderr = r#"
/tmp/proof_123.lean:3:2: error: unsolved goals
n : Nat
⊢ n = n + 1
"#;
        
        let summary = parse_lean_errors(stderr);
        assert!(summary.contains("unsolved goals"));
    }
}