use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::PathBuf;
use std::process::{Child, Command};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{
    AppHandle, Manager, PhysicalPosition, PhysicalSize, RunEvent, WebviewUrl, WebviewWindowBuilder,
};

struct AppState {
    server: Mutex<Option<Child>>,
    quitting: AtomicBool,
    floating_locked: AtomicBool,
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

fn http_get_local_json(path: &str) -> Option<serde_json::Value> {
    let addr: SocketAddr = "127.0.0.1:3333".parse().ok()?;
    let mut stream = TcpStream::connect_timeout(&addr, Duration::from_millis(220)).ok()?;
    let _ = stream.set_read_timeout(Some(Duration::from_millis(350)));
    let _ = stream.set_write_timeout(Some(Duration::from_millis(250)));

    let req = format!(
        "GET {} HTTP/1.1\r\nHost: 127.0.0.1:3333\r\nConnection: close\r\n\r\n",
        path
    );
    stream.write_all(req.as_bytes()).ok()?;

    let mut resp = String::new();
    stream.read_to_string(&mut resp).ok()?;
    let body = resp.split("\r\n\r\n").nth(1)?;
    serde_json::from_str(body).ok()
}

fn http_post_local_json(path: &str, json_body: &str) {
    let addr: SocketAddr = match "127.0.0.1:3333".parse() {
        Ok(a) => a,
        Err(_) => return,
    };
    if let Ok(mut stream) = TcpStream::connect_timeout(&addr, Duration::from_millis(220)) {
        let _ = stream.set_write_timeout(Some(Duration::from_millis(250)));
        let req = format!(
            "POST {} HTTP/1.1\r\nHost: 127.0.0.1:3333\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{}",
            path,
            json_body.len(),
            json_body
        );
        let _ = stream.write_all(req.as_bytes());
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

fn position_floating_window(win: &tauri::WebviewWindow, preset: &str) {
    let monitor = win
        .current_monitor()
        .ok()
        .flatten()
        .or_else(|| win.primary_monitor().ok().flatten());

    if let Some(mon) = monitor {
        let scale = win.scale_factor().unwrap_or(1.0);
        let mon_pos = mon.position();
        let mon_size = mon.size();
        let win_size = win
            .outer_size()
            .unwrap_or(PhysicalSize::new((350.0 * scale) as u32, (460.0 * scale) as u32));

        let margin = (22.0 * scale) as i32;
        let bottom_taskbar_margin = (58.0 * scale) as i32;

        let (x, y) = match preset {
            "top-left" => (mon_pos.x + margin, mon_pos.y + margin),
            "bottom-left" => (
                mon_pos.x + margin,
                mon_pos.y + (mon_size.height as i32) - (win_size.height as i32) - bottom_taskbar_margin,
            ),
            "bottom-right" => (
                mon_pos.x + (mon_size.width as i32) - (win_size.width as i32) - margin,
                mon_pos.y + (mon_size.height as i32) - (win_size.height as i32) - bottom_taskbar_margin,
            ),
            _ => (
                // Default: top-right (sudut kanan atas seperti TikTok LIVE Studio)
                mon_pos.x + (mon_size.width as i32) - (win_size.width as i32) - margin,
                mon_pos.y + margin,
            ),
        };

        let _ = win.set_position(PhysicalPosition::new(x, y));
    }
}

fn apply_floating_lock_state(app: &AppHandle, locked: bool) {
    if let Some(state) = app.try_state::<AppState>() {
        state.floating_locked.store(locked, Ordering::SeqCst);
    }
    if let Some(win) = app.get_webview_window("floating_chat") {
        let _ = win.set_always_on_top(true);
        let _ = win.set_ignore_cursor_events(locked);
        if !locked {
            let _ = win.eval("window.__setUnlockHover && window.__setUnlockHover(false);");
        }
    }
}

fn open_or_show_floating_window(app: &AppHandle, preset: Option<&str>, force_move: bool) {
    if let Some(win) = app.get_webview_window("floating_chat") {
        let _ = win.unminimize();
        let _ = win.show();
        let _ = win.set_always_on_top(true);
        if force_move {
            position_floating_window(&win, preset.unwrap_or("top-right"));
        }
        return;
    }

    if let Ok(win) = WebviewWindowBuilder::new(
        app,
        "floating_chat",
        WebviewUrl::App("floating.html".into()),
    )
    .title("Vexora — Chat Melayang (1-Monitor)")
    .inner_size(350.0, 460.0)
    .min_inner_size(250.0, 200.0)
    .decorations(false)
    .transparent(true)
    .shadow(false)
    .always_on_top(true)
    .resizable(true)
    .skip_taskbar(false)
    .build()
    {
        position_floating_window(&win, preset.unwrap_or("top-right"));
        let is_locked = app
            .try_state::<AppState>()
            .map(|s| s.floating_locked.load(Ordering::SeqCst))
            .unwrap_or(false);
        let _ = win.set_ignore_cursor_events(is_locked);

        let app_clone = app.clone();
        win.on_window_event(move |ev| {
            if let tauri::WindowEvent::Destroyed = ev {
                if let Some(st) = app_clone.try_state::<AppState>() {
                    st.floating_locked.store(false, Ordering::SeqCst);
                }
                http_post_local_json(
                    "/api/floating-hud/action",
                    r#"{"action":"close","source":"native_sync"}"#,
                );
            }
        });
    }
}

fn close_floating_window(app: &AppHandle) {
    if let Some(state) = app.try_state::<AppState>() {
        state.floating_locked.store(false, Ordering::SeqCst);
    }
    if let Some(win) = app.get_webview_window("floating_chat") {
        let _ = win.set_ignore_cursor_events(false);
        let _ = win.close();
    }
}

#[tauri::command]
fn floating_hud_start_drag(win: tauri::WebviewWindow) {
    let _ = win.start_dragging();
}

#[tauri::command]
async fn floating_hud_set_locked(app: AppHandle, locked: bool) {
    apply_floating_lock_state(&app, locked);
}

#[tauri::command]
async fn floating_hud_close(app: AppHandle) {
    close_floating_window(&app);
}

#[tauri::command]
async fn floating_hud_control(app: AppHandle, action: String, preset: Option<String>, locked: Option<bool>) {
    match action.as_str() {
        "open" => open_or_show_floating_window(&app, preset.as_deref(), false),
        "move_preset" => open_or_show_floating_window(&app, preset.as_deref(), true),
        "close" => close_floating_window(&app),
        "toggle" => {
            if app.get_webview_window("floating_chat").is_some() {
                close_floating_window(&app);
            } else {
                open_or_show_floating_window(&app, preset.as_deref(), false);
            }
        }
        "lock" => apply_floating_lock_state(&app, true),
        "unlock" => apply_floating_lock_state(&app, false),
        "toggle_lock" => {
            let next = locked.unwrap_or_else(|| {
                app.try_state::<AppState>()
                    .map(|s| !s.floating_locked.load(Ordering::SeqCst))
                    .unwrap_or(true)
            });
            apply_floating_lock_state(&app, next);
        }
        _ => {}
    }
}

fn start_floating_hud_watcher(app_handle: AppHandle) {
    std::thread::spawn(move || {
        let mut last_seq: i64 = -1;
        let mut hover_ticks: u8 = 0;
        let mut unlock_zone_active = false;
        let mut tick_counter: u32 = 0;

        loop {
            if app_handle
                .try_state::<AppState>()
                .map(|s| s.quitting.load(Ordering::SeqCst))
                .unwrap_or(true)
            {
                break;
            }

            // 1. Smart Top-Right Unlock Zone saat Mode Terkunci (Tembus Klik Mouse)
            // Membiarkan 98% area chat tembus klik ke dalam game, namun mengizinkan klik tombol
            // "Buka" di pojok kanan atas jika kursor diarahkan ke gembok selama ~200ms!
            let is_locked = app_handle
                .try_state::<AppState>()
                .map(|s| s.floating_locked.load(Ordering::SeqCst))
                .unwrap_or(false);

            if is_locked {
                if let Some(win) = app_handle.get_webview_window("floating_chat") {
                    if let (Ok(cursor), Ok(w_pos), Ok(w_size)) =
                        (win.cursor_position(), win.outer_position(), win.outer_size())
                    {
                        let scale = win.scale_factor().unwrap_or(1.0);
                        let right = (w_pos.x as f64) + (w_size.width as f64);
                        let top = w_pos.y as f64;
                        let zone_w = 92.0 * scale;
                        let zone_h = 36.0 * scale;

                        let in_unlock_corner = cursor.x >= (right - zone_w)
                            && cursor.x <= (right + 4.0)
                            && cursor.y >= (top - 4.0)
                            && cursor.y <= (top + zone_h);

                        if in_unlock_corner {
                            hover_ticks = hover_ticks.saturating_add(1);
                            if hover_ticks >= 2 && !unlock_zone_active {
                                unlock_zone_active = true;
                                let _ = win.set_ignore_cursor_events(false);
                                let _ = win.eval(
                                    "window.__setUnlockHover && window.__setUnlockHover(true);",
                                );
                            }
                        } else {
                            hover_ticks = 0;
                            if unlock_zone_active {
                                unlock_zone_active = false;
                                let _ = win.set_ignore_cursor_events(true);
                                let _ = win.eval(
                                    "window.__setUnlockHover && window.__setUnlockHover(false);",
                                );
                            }
                        }
                    }
                }
            } else {
                hover_ticks = 0;
                unlock_zone_active = false;
            }

            // 2. Sinkronisasi perintah dari Studio / Browser / Server setiap ~480ms
            tick_counter = tick_counter.wrapping_add(1);
            if tick_counter % 4 == 0 {
                if let Some(json) = http_get_local_json("/api/floating-hud/state") {
                    if let Some(rt) = json.get("runtime") {
                        let seq = rt.get("seq").and_then(|v| v.as_i64()).unwrap_or(0);
                        if last_seq == -1 {
                            last_seq = seq;
                        } else if seq != last_seq {
                            last_seq = seq;
                            let want_open =
                                rt.get("open").and_then(|v| v.as_bool()).unwrap_or(false);
                            let want_locked =
                                rt.get("locked").and_then(|v| v.as_bool()).unwrap_or(false);
                            let action = rt
                                .get("lastAction")
                                .and_then(|v| v.as_str())
                                .unwrap_or("")
                                .to_string();
                            let preset = rt
                                .get("preset")
                                .and_then(|v| v.as_str())
                                .unwrap_or("top-right")
                                .to_string();

                            let handle_for_ui = app_handle.clone();
                            let _ = app_handle.run_on_main_thread(move || {
                                if want_open {
                                    let force_move = action == "move_preset";
                                    open_or_show_floating_window(
                                        &handle_for_ui,
                                        Some(&preset),
                                        force_move,
                                    );
                                    apply_floating_lock_state(&handle_for_ui, want_locked);
                                } else {
                                    close_floating_window(&handle_for_ui);
                                }
                            });
                        }
                    }
                }
            }

            std::thread::sleep(Duration::from_millis(120));
        }
    });
}

fn setup_system_tray(app: &AppHandle) -> tauri::Result<()> {
    let open_studio =
        MenuItem::with_id(app, "open_studio", "Buka Vexora Studio", true, None::<&str>)?;
    let toggle_floating = MenuItem::with_id(
        app,
        "toggle_floating",
        "💬 Buka / Tutup Chat Melayang (1-Monitor)",
        true,
        None::<&str>,
    )?;
    let toggle_floating_lock = MenuItem::with_id(
        app,
        "toggle_floating_lock",
        "🔒 Kunci / Buka Tembus Klik Chat Melayang",
        true,
        None::<&str>,
    )?;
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
        &[
            &open_studio,
            &toggle_floating,
            &toggle_floating_lock,
            &sep1,
            &open_dock,
            &open_overlay,
            &sep2,
            &quit_all,
        ],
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
            "toggle_floating" => {
                let will_open = app_handle.get_webview_window("floating_chat").is_none();
                if will_open {
                    open_or_show_floating_window(app_handle, Some("top-right"), false);
                    http_post_local_json(
                        "/api/floating-hud/action",
                        r#"{"action":"open","source":"native_sync"}"#,
                    );
                } else {
                    close_floating_window(app_handle);
                    http_post_local_json(
                        "/api/floating-hud/action",
                        r#"{"action":"close","source":"native_sync"}"#,
                    );
                }
            }
            "toggle_floating_lock" => {
                if app_handle.get_webview_window("floating_chat").is_none() {
                    open_or_show_floating_window(app_handle, Some("top-right"), false);
                }
                let next_locked = app_handle
                    .try_state::<AppState>()
                    .map(|s| !s.floating_locked.load(Ordering::SeqCst))
                    .unwrap_or(true);
                apply_floating_lock_state(app_handle, next_locked);
                let body = if next_locked {
                    r#"{"action":"lock","source":"native_sync"}"#
                } else {
                    r#"{"action":"unlock","source":"native_sync"}"#
                };
                http_post_local_json("/api/floating-hud/action", body);
            }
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
            floating_locked: AtomicBool::new(false),
        })
        .invoke_handler(tauri::generate_handler![
            floating_hud_start_drag,
            floating_hud_set_locked,
            floating_hud_close,
            floating_hud_control
        ])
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
                                wait_for_local_server(30);
                            }
                            Err(err) => {
                                eprintln!("[Vexora Rust] Gagal menjalankan embedded server: {err}");
                            }
                        }
                    }
                }
            }

            // Jalankan watcher ringan untuk Jendela Chat Melayang 1-Monitor
            start_floating_hud_watcher(app_handle);

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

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
