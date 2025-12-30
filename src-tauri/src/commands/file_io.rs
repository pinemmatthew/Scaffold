// commands/file_io.rs - File I/O with Tauri v2 API

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaveFileResponse {
    pub success: bool,
    pub file_path: Option<String>,
    pub error: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OpenFileResponse {
    pub success: bool,
    pub content: Option<String>,
    pub file_path: Option<String>,
    pub error: Option<String>,
}

#[tauri::command]
pub async fn save_file(
    content: String,
    path: Option<String>,
) -> Result<SaveFileResponse, String> {
    log::info!("=== SAVE FILE REQUEST ===");
    log::info!("Content length: {} characters", content.len());
    log::info!("Path provided: {:?}", path);
    
    let file_path = match path {
        Some(p) => {
            let path_buf = PathBuf::from(&p);
            log::info!("Using provided path: {:?}", path_buf);
            path_buf
        }
        None => {
            log::error!("No file path provided");
            return Ok(SaveFileResponse {
                success: false,
                file_path: None,
                error: Some("No file path provided. Use save_file_dialog for interactive save.".to_string()),
            });
        }
    };
    
    if let Some(parent) = file_path.parent() {
        if !parent.exists() {
            log::warn!("Parent directory does not exist, creating: {:?}", parent);
            if let Err(e) = fs::create_dir_all(parent) {
                log::error!("Failed to create parent directories: {}", e);
                return Ok(SaveFileResponse {
                    success: false,
                    file_path: None,
                    error: Some(format!("Failed to create directory: {}", e)),
                });
            }
        }
    }
    
    log::info!("Writing file to: {:?}", file_path);
    match fs::write(&file_path, &content) {
        Ok(_) => {
            log::info!("✓ File saved successfully: {:?}", file_path);
            log::info!("Wrote {} bytes", content.len());
            
            Ok(SaveFileResponse {
                success: true,
                file_path: Some(file_path.to_string_lossy().to_string()),
                error: None,
            })
        }
        Err(e) => {
            log::error!("✗ Failed to save file: {}", e);
            Ok(SaveFileResponse {
                success: false,
                file_path: None,
                error: Some(format!("Failed to write file: {}", e)),
            })
        }
    }
}

#[tauri::command]
pub async fn save_file_dialog(
    app: tauri::AppHandle,
    content: String,
    default_name: Option<String>,
) -> Result<SaveFileResponse, String> {
    log::info!("=== SAVE FILE DIALOG ===");
    log::info!("Content length: {} characters", content.len());
    log::info!("Default name: {:?}", default_name);
    
    use tauri_plugin_dialog::DialogExt;
    
    let file_path = app.dialog()
        .file()
        .set_title("Save Proof")
        .set_file_name(&default_name.unwrap_or_else(|| "proof.txt".to_string()))
        .add_filter("Text Files", &["txt"])
        .add_filter("Markdown Files", &["md"])
        .add_filter("All Files", &["*"])
        .blocking_save_file();
    
    match file_path {
        Some(path) => {
            log::info!("User selected path: {:?}", path);
            
            // Convert FilePath to PathBuf
            let path_buf = path.as_path().ok_or("Invalid path")?;
            
            match fs::write(path_buf, &content) {
                Ok(_) => {
                    log::info!("✓ File saved successfully via dialog");
                    Ok(SaveFileResponse {
                        success: true,
                        file_path: Some(path_buf.to_string_lossy().to_string()),
                        error: None,
                    })
                }
                Err(e) => {
                    log::error!("✗ Failed to save file: {}", e);
                    Ok(SaveFileResponse {
                        success: false,
                        file_path: None,
                        error: Some(format!("Failed to write file: {}", e)),
                    })
                }
            }
        }
        None => {
            log::info!("User cancelled save dialog");
            Ok(SaveFileResponse {
                success: false,
                file_path: None,
                error: Some("Save cancelled by user".to_string()),
            })
        }
    }
}

#[tauri::command]
pub async fn open_file(path: String) -> Result<OpenFileResponse, String> {
    log::info!("=== OPEN FILE REQUEST ===");
    log::info!("Path: {}", path);
    
    let file_path = PathBuf::from(&path);
    
    if !file_path.exists() {
        log::error!("File does not exist: {:?}", file_path);
        return Ok(OpenFileResponse {
            success: false,
            content: None,
            file_path: None,
            error: Some(format!("File does not exist: {}", path)),
        });
    }
    
    if !file_path.is_file() {
        log::error!("Path is not a file: {:?}", file_path);
        return Ok(OpenFileResponse {
            success: false,
            content: None,
            file_path: None,
            error: Some(format!("Path is not a file: {}", path)),
        });
    }
    
    log::info!("Reading file: {:?}", file_path);
    match fs::read_to_string(&file_path) {
        Ok(content) => {
            log::info!("✓ File opened successfully");
            log::info!("Read {} characters", content.len());
            
            Ok(OpenFileResponse {
                success: true,
                content: Some(content),
                file_path: Some(path),
                error: None,
            })
        }
        Err(e) => {
            log::error!("✗ Failed to read file: {}", e);
            Ok(OpenFileResponse {
                success: false,
                content: None,
                file_path: None,
                error: Some(format!("Failed to read file: {}", e)),
            })
        }
    }
}

#[tauri::command]
pub async fn open_file_dialog(app: tauri::AppHandle) -> Result<OpenFileResponse, String> {
    log::info!("=== OPEN FILE DIALOG ===");
    
    use tauri_plugin_dialog::DialogExt;
    
    let file_path = app.dialog()
        .file()
        .set_title("Open Proof")
        .add_filter("Text Files", &["txt", "md"])
        .add_filter("All Files", &["*"])
        .blocking_pick_file();
    
    match file_path {
        Some(path) => {
            log::info!("User selected path: {:?}", path);
            
            // Convert FilePath to PathBuf
            let path_buf = path.as_path().ok_or("Invalid path")?;
            
            match fs::read_to_string(path_buf) {
                Ok(content) => {
                    log::info!("✓ File opened successfully via dialog");
                    log::info!("Read {} characters", content.len());
                    
                    Ok(OpenFileResponse {
                        success: true,
                        content: Some(content),
                        file_path: Some(path_buf.to_string_lossy().to_string()),
                        error: None,
                    })
                }
                Err(e) => {
                    log::error!("✗ Failed to read file: {}", e);
                    Ok(OpenFileResponse {
                        success: false,
                        content: None,
                        file_path: None,
                        error: Some(format!("Failed to read file: {}", e)),
                    })
                }
            }
        }
        None => {
            log::info!("User cancelled open dialog");
            Ok(OpenFileResponse {
                success: false,
                content: None,
                file_path: None,
                error: Some("Open cancelled by user".to_string()),
            })
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    
    #[tokio::test]
    async fn test_save_and_open_file() {
        let temp_dir = std::env::temp_dir();
        let test_file = temp_dir.join("test_proof.txt");
        let test_content = "Test proof content\nLine 2\nLine 3";
        
        let _ = fs::remove_file(&test_file);
        
        let save_result = save_file(
            test_content.to_string(),
            Some(test_file.to_string_lossy().to_string()),
        ).await.unwrap();
        
        assert!(save_result.success, "Save should succeed");
        assert!(test_file.exists(), "File should exist after save");
        
        let open_result = open_file(test_file.to_string_lossy().to_string())
            .await
            .unwrap();
        
        assert!(open_result.success, "Open should succeed");
        assert_eq!(
            open_result.content.unwrap(),
            test_content,
            "Content should match"
        );
        
        let _ = fs::remove_file(&test_file);
    }
}