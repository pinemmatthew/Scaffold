// lean/runner.rs - Lean compiler invocation and process management

use std::process::{Command, Stdio};
use std::path::Path;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LeanResult {
    pub success: bool,
    pub stdout: String,
    pub stderr: String,
    pub exit_code: Option<i32>,
}

/// Run Lean compiler on a specific file
pub fn run_lean(file_path: &str) -> Result<LeanResult, String> {
    log::info!("Running Lean compiler on: {}", file_path);
    
    // Validate file exists
    if !Path::new(file_path).exists() {
        let err = format!("File does not exist: {}", file_path);
        log::error!("{}", err);
        return Err(err);
    }
    
    // Check if Lean is installed
    if !check_lean_installed() {
        let err = "Lean 4 compiler not found in PATH".to_string();
        log::error!("{}", err);
        return Err(err);
    }
    
    log::debug!("Executing: lean {}", file_path);
    
    // Run Lean
    let output = Command::new("lean")
        .arg(file_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output();
    
    match output {
        Ok(output) => {
            let stdout = String::from_utf8_lossy(&output.stdout).to_string();
            let stderr = String::from_utf8_lossy(&output.stderr).to_string();
            let exit_code = output.status.code();
            let success = output.status.success();
            
            log::info!("Lean finished with exit code: {:?}", exit_code);
            log::debug!("Stdout length: {} bytes", stdout.len());
            log::debug!("Stderr length: {} bytes", stderr.len());
            
            if success {
                log::info!("✓ Lean execution successful");
            } else {
                log::warn!("✗ Lean execution failed");
            }
            
            Ok(LeanResult {
                success,
                stdout,
                stderr,
                exit_code,
            })
        }
        Err(e) => {
            let err = format!("Failed to execute Lean: {}", e);
            log::error!("{}", err);
            Err(err)
        }
    }
}

/// Check if Lean 4 is installed and accessible
pub fn check_lean_installed() -> bool {
    log::debug!("Checking Lean installation...");
    
    let result = Command::new("lean")
        .arg("--version")
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status();
    
    match result {
        Ok(status) => {
            let installed = status.success();
            log::debug!("Lean installed: {}", installed);
            installed
        }
        Err(_) => {
            log::debug!("Lean not found in PATH");
            false
        }
    }
}

/// Get Lean version string
pub fn get_lean_version() -> Option<String> {
    log::debug!("Getting Lean version...");
    
    let output = Command::new("lean")
        .arg("--version")
        .output();
    
    match output {
        Ok(output) if output.status.success() => {
            let version = String::from_utf8_lossy(&output.stdout)
                .trim()
                .to_string();
            log::info!("Lean version: {}", version);
            Some(version)
        }
        _ => {
            log::warn!("Failed to get Lean version");
            None
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[test]
    fn test_check_lean_installed() {
        let installed = check_lean_installed();
        println!("Lean installed: {}", installed);
    }
    
    #[test]
    fn test_get_lean_version() {
        if check_lean_installed() {
            let version = get_lean_version();
            assert!(version.is_some(), "Should get version if Lean is installed");
            
            let version_str = version.unwrap();
            assert!(!version_str.is_empty(), "Version string should not be empty");
            
            println!("Lean version: {}", version_str);
        }
    }
}