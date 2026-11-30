use std::net::{SocketAddr, TcpStream};
use std::path::PathBuf;
use std::process::{Child, Command};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};

struct AppState {
    server: Mutex<Option<Child>>,
    quitting: AtomicBool,
}

struct ServerLaunchSpec {
    node_bin: PathBuf,
    script_path: PathBuf,
    working_dir: PathBuf,
    is_bundled: bool,
}

fn find_server_launch_spec(app: &AppHandle) -> Option<ServerLaunchSpec> {
    let mut runtime_candidates: Vec<PathBuf> = Vec::new();

    // 1. Prioritas utama: Embedded runtime di dalam folder instalasi Tauri (resource_dir/runtime)
    if let Ok(res_dir) = app.path().resource_dir() {
        runtime_candidates.push(res_dir.join("runtime"));
    }

    // 2. Fallback di sebelah file .exe (portable / unpacked)
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(exe_dir) = exe_path.parent() {
            runtime_candidates.push(exe_dir.join("runtime"));
        }
    }

    for rt_dir in runtime_candidates {
        let node_exe = rt_dir.join("node.exe");
        let script = rt_dir.join("server").join("index.js");
        if node_exe.exists() && script.exists() {
            return Some(ServerLaunchSpec {
                node_bin: node_exe,
                script_path: script,
                working_dir: rt_dir,
                is_bundled: true,
            });
        }
    }

    // 3. Fallback workspace development lokal
    let mut dev_dirs: Vec<PathBuf> = Vec::new();
    if let Ok(cur) = std::env::current_dir() {
        dev_dirs.push(cur.clone());
        if let Some(parent) = cur.parent() {
            dev_dirs.push(parent.to_path_buf());
        }
    }
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(parent) = exe_path.parent() {
            dev_dirs.push(parent.to_path_buf());
            if let Some(gp) = parent.parent() {
                dev_dirs.push(gp.to_path_buf());
                if let Some(ggp) = gp.parent() {
                    dev_dirs.push(ggp.to_path_buf());
                }
            }
        }
    }

    for dir in dev_dirs {
        let script = dir.join("server").join("index.js");
        if script.exists() {
            let bundled_dev_node = dir.join("src-tauri").join("runtime").join("node.exe");
            let node_bin = if bundled_dev_node.exists() {
                bundled_dev_node
            } else {
                PathBuf::from("node")
            };
            return Some(ServerLaunchSpec {
                node_bin,
                script_path: script,
                working_dir: dir,
                is_bundled: false,
            });
        }
    }

    None
}

fn is_port_3333_open() -> bool {
    let addr: SocketAddr = "127.0.0.1:3333".parse().unwrap();
    TcpStream::connect_timeout(&addr, Duration::from_millis(250)).is_ok()
}

fn wait_for_local_server(max_attempts: usize) {
    for _ in 0..max_attempts {
        if is_port_3333_open() {
            return;
        }
        std::thread::sleep(Duration::from_millis(120));
    }
}

fn kill_child_server(app: &AppHandle) {
    if let Some(state) = app.try_state::<AppState>() {
        if let Ok(mut lock) = state.server.lock() {
            if let Some(mut child) = lock.take() {
                let _ = child.kill();
                let _ = child.wait();
            }
        }
    }
}

fn open_url_in_default_browser(url: &str) {
    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x08000000;
        let _ = Command::new("cmd")
            .args(["/C", "start", "", url])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn();
    }
}

fn reopen_or_focus_main_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.unminimize();
        let _ = win.show();
        let _ = win.set_focus();
        return;
    }

    let title = format!(
        "Vexora Stream v{} — Unified Live & Donation Suite",
        env!("CARGO_PKG_VERSION")
    );
    if let Ok(win) = WebviewWindowBuilder::new(app, "main", WebviewUrl::App("index.html".into()))
        .title(title)
        .inner_size(1340.0, 860.0)
        .min_inner_size(960.0, 650.0)
        .resizable(true)
        .build()
    {
        let _ = win.set_focus();
    }
}

fn setup_system_tray(app: &AppHandle) -> tauri::Result<()> {
    let open_studio = MenuItem::with_id(app, "open_studio", "Buka Vexora Studio", true, None::<&str>)?;
    let sep1 = PredefinedMenuItem::separator(app)?;
    let open_dock = MenuItem::with_id(
        app,
        "open_dock",
        "Buka OBS Multi-Chat Dock di Browser",
        true,
        None::<&str>,
    )?;
    let open_overlay = MenuItem::with_id(
        app,
        "open_overlay",
        "Buka OBS All-in-One Overlay di Browser",
        true,
        None::<&str>,
    )?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let quit_all = MenuItem::with_id(
        app,
        "quit_all",
        "Keluar Sepenuhnya (Matikan Server OBS)",
        true,
        None::<&str>,
    )?;

    let menu = Menu::with_items(
        app,
        &[&open_studio, &sep1, &open_dock, &open_overlay, &sep2, &quit_all],
    )?;

    let tooltip = format!(
        "Vexora Stream v{} (Native Rust) — Server OBS Port 3333 Aktif",
        env!("CARGO_PKG_VERSION")
    );

    let mut tray_builder = TrayIconBuilder::new()
        .menu(&menu)
        .tooltip(tooltip)
        .show_menu_on_left_click(false)
        .on_menu_event(|app_handle, event| match event.id().as_ref() {
            "open_studio" => reopen_or_focus_main_window(app_handle),
            "open_dock" => open_url_in_default_browser("http://localhost:3333/dock"),
            "open_overlay" => open_url_in_default_browser("http://localhost:3333/overlay/all-in-one"),
            "quit_all" => {
                if let Some(state) = app_handle.try_state::<AppState>() {
                    state.quitting.store(true, Ordering::SeqCst);
                }
                kill_child_server(app_handle);
                app_handle.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                reopen_or_focus_main_window(tray.app_handle());
            }
        });

    if let Some(icon) = app.default_window_icon().cloned() {
        tray_builder = tray_builder.icon(icon);
    }

    tray_builder.build(app)?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .manage(AppState {
            server: Mutex::new(None),
            quitting: AtomicBool::new(false),
        })
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            let app_handle = app.handle().clone();

            // Aktifkan Native Rust System Tray
            if let Err(err) = setup_system_tray(&app_handle) {
                eprintln!("[Vexora Rust] Peringatan gagal inisialisasi System Tray: {err}");
            }

            // Jalankan embedded server lokal di port 3333 jika belum aktif
            if !is_port_3333_open() {
                if let Some(spec) = find_server_launch_spec(&app_handle) {
                    #[cfg(target_os = "windows")]
                    {
                        use std::os::windows::process::CommandExt;
                        const CREATE_NO_WINDOW: u32 = 0x08000000;

                        let parent_pid = std::process::id().to_string();
                        let mut cmd = Command::new(&spec.node_bin);
                        cmd.arg(&spec.script_path)
                            .arg("--parent-pid")
                            .arg(&parent_pid)
                            .current_dir(&spec.working_dir)
                            .creation_flags(CREATE_NO_WINDOW);

                        // Gunakan folder %APPDATA%\com.vexorastudios.vexorastream\data saat terinstal mandiri
                        // agar konfigurasi, upload suara/GIF, & klasemen aman saat auto-upgrade versi baru
                        if spec.is_bundled {
                            if let Ok(app_data) = app_handle.path().app_data_dir() {
                                let data_dir = app_data.join("data");
                                let _ = std::fs::create_dir_all(&data_dir);
                                cmd.env("VEXORA_DATA_DIR", &data_dir);
                            }
                        }

                        match cmd.spawn() {
                            Ok(child) => {
                                let state = app_handle.state::<AppState>();
                                if let Ok(mut lock) = state.server.lock() {
                                    *lock = Some(child);
                                }
                                // Tunggu sebentar hingga port 3333 siap melayani UI & OBS
                                wait_for_local_server(30);
                            }
                            Err(err) => {
                                eprintln!("[Vexora Rust] Gagal menjalankan embedded server: {err}");
                            }
                        }
                    }
                }
            }

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    // Native Rust Low-RAM System Tray Loop:
    // Menutup jendela Studio menghancurkan WebView2 (~200 MB RAM bebas),
    // sementara proses Native Rust (~4 MB RAM) & server OBS port 3333 tetap aktif di System Tray!
    app.run(|app_handle, event| match event {
        RunEvent::ExitRequested { api, .. } => {
            let is_quitting = app_handle
                .try_state::<AppState>()
                .map(|s| s.quitting.load(Ordering::SeqCst))
                .unwrap_or(true);
            if !is_quitting {
                api.prevent_exit();
            }
        }
        RunEvent::Exit => {
            kill_child_server(app_handle);
        }
        _ => {}
    });
}
