
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri::plugin::os::init())
        .setup(|_app| {
            println!("DevMind AI started successfully");
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Failed to start DevMind AI");
}
