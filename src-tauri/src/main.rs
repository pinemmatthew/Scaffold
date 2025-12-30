// main.rs - Tauri v2 backend entry point

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod lean;

use commands::{
    generate::generate_lean,
    validate::validate_lean,
    file_io::{save_file, open_file, save_file_dialog, open_file_dialog}
};

fn main() {
    env_logger::Builder::from_default_env()
        .filter_level(log::LevelFilter::Info)
        .init();
    
    log::info!("Starting Proof Editor (Tauri v2)...");
    
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            generate_lean,
            validate_lean,
            save_file,
            open_file,
            save_file_dialog,
            open_file_dialog,
            check_lean_installation,
            get_app_version
        ])
        .setup(|_app| {
            log::info!("Proof Editor initialized successfully");
            
            if crate::lean::runner::check_lean_installed() {
                log::info!("Lean 4 compiler detected");
            } else {
                log::warn!("Lean 4 compiler not found - validation will not be available");
            }
            
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[tauri::command]
fn check_lean_installation() -> Result<bool, String> {
    Ok(crate::lean::runner::check_lean_installed())
}

#[tauri::command]
fn get_app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}