/**
 * Vexora Stream - Desktop Application (Electron Main Process - Ultra-Light Edition)
 * Dilengkapi V8 Memory Cap, System Tray Mode (Zero-UI RAM Saver), & Background Server Port 3333.
 */

const { app, BrowserWindow, Menu, Tray, nativeImage, shell, dialog, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');

// Optimisasi Chromium & V8 agar hemat RAM saat bermain game berat + OBS
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=256');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-domain-reliability');

// Cegah multi-instance (hanya 1 instance Vexora Stream yang berjalan)
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  let mainWindow = null;
  let tray = null;
  let isQuitting = false;
  let trayNoticeShown = false;

  // Pastikan folder data user writable di AppData
  try {
    const userDataPath = path.join(app.getPath('userData'), 'data');
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    process.env.VEXORA_DATA_DIR = userDataPath;
  } catch (err) {
    console.warn('[Main] Gagal inisialisasi userDataPath:', err.message);
  }

  // Jalankan server backend Vexora Stream di localhost PC masing-masing
  const http = require('http');
  const { PORT } = require('./server/index.js');
  const activePort = PORT || 3333;
  const serverUrl = `http://localhost:${activePort}`;
  const dockUrl = `${serverUrl}/dock`;
  const overlayUrl = `${serverUrl}/overlay/all-in-one`;

  function waitForLocalServer(retries = 30) {
    return new Promise((resolve) => {
      const check = (left) => {
        const req = http.get(`http://127.0.0.1:${activePort}/api/ping`, (res) => {
          res.resume();
          if (res.statusCode === 200) resolve(true);
          else if (left > 0) setTimeout(() => check(left - 1), 150);
          else resolve(false);
        });
        req.on('error', () => {
          if (left > 0) setTimeout(() => check(left - 1), 150);
          else resolve(false);
        });
        req.setTimeout(500, () => {
          req.destroy();
        });
      };
      check(retries);
    });
  }

  function getAppIcon() {
    const unpackedIco = path.join(__dirname.replace('app.asar', 'app.asar.unpacked'), 'assets', 'icon.ico');
    if (fs.existsSync(unpackedIco)) {
      return nativeImage.createFromPath(unpackedIco);
    }
    const icoPath = path.join(__dirname, 'assets', 'icon.ico');
    if (fs.existsSync(icoPath)) {
      return nativeImage.createFromPath(icoPath);
    }
    // Fallback ikon 16x16 ungu-indigo ringan jika file icon.ico belum ada
    const svgDataUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAEKADAAQAAAABAAAAEAAAAAA0VXHyAAAAPUlEQVQ4EWNkYPj/n4ECwMRABaBqAA5N6OLoBqCbQKwB2Awg1gBiDSDWAGININYAYg0YNYBh1ABiDSDWAAAmhAQRN599sQAAAABJRU5ErkJggg==';
    return nativeImage.createFromDataURL(svgDataUrl);
  }

  function enterLowRamTrayMode() {
    if (mainWindow && !mainWindow.isDestroyed()) {
      // Hancurkan proses Chromium Renderer sepenuhnya (membebaskan ~250MB+ RAM & 100% GPU UI)
      // sementara server localhost:3333 tetap melayani OBS Overlay & OBS Dock!
      mainWindow.destroy();
      mainWindow = null;
    }
    updateTrayMenu();

    if (tray && !trayNoticeShown && process.platform === 'win32') {
      trayNoticeShown = true;
      try {
        tray.displayBalloon({
          title: 'Vexora Mode Hemat RAM Aktif',
          content: 'Jendela Studio ditutup untuk menghemat ~250MB RAM. Server OBS tetap jalan di System Tray!'
        });
      } catch (_) {}
    }
  }

  function updateTrayMenu() {
    if (!tray) return;
    const isWindowOpen = Boolean(mainWindow && !mainWindow.isDestroyed());
    const contextMenu = Menu.buildFromTemplate([
      {
        label: isWindowOpen ? 'Tampilkan Vexora Studio' : 'Buka Kembali Vexora Studio',
        click: () => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
          } else {
            createMainWindow();
          }
        }
      },
      {
        label: 'Mode Hemat RAM (Tutup UI, Server Tetap Jalan)',
        enabled: isWindowOpen,
        click: () => enterLowRamTrayMode()
      },
      { type: 'separator' },
      {
        label: 'Salin Link OBS Overlay',
        click: () => clipboard.writeText(overlayUrl)
      },
      {
        label: 'Salin Link OBS Dock',
        click: () => clipboard.writeText(dockUrl)
      },
      { type: 'separator' },
      {
        label: 'Keluar Sepenuhnya (Matikan Server)',
        click: () => {
          isQuitting = true;
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(contextMenu);
  }

  function setupSystemTray() {
    if (tray) return;
    try {
      tray = new Tray(getAppIcon());
      tray.setToolTip('Vexora Stream — Live Server Aktif (Port 3333)');
      tray.on('double-click', () => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        } else {
          createMainWindow();
        }
      });
      updateTrayMenu();
    } catch (err) {
      console.warn('[Main] Gagal membuat System Tray:', err.message);
    }
  }

  async function createMainWindow() {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
      return;
    }

    const iconPath = path.join(__dirname, 'assets', 'icon.ico');
    mainWindow = new BrowserWindow({
      width: 1320,
      height: 860,
      minWidth: 960,
      minHeight: 650,
      title: 'Vexora Stream — Unified Live Suite (TikTok + YouTube + Twitch)',
      icon: fs.existsSync(iconPath) ? iconPath : undefined,
      backgroundColor: '#0a0d14',
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        backgroundThrottling: true,
        spellcheck: false
      }
    });

    await waitForLocalServer();
    mainWindow.loadURL(serverUrl);

    mainWindow.once('ready-to-show', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.show();
        updateTrayMenu();
      }
    });

    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('http:') || url.startsWith('https:')) {
        shell.openExternal(url);
      }
      return { action: 'deny' };
    });

    // Saat klik tombol silang (X), masuk ke Mode Hemat RAM di System Tray agar live OBS tidak terputus
    mainWindow.on('close', (event) => {
      if (!isQuitting && tray) {
        event.preventDefault();
        enterLowRamTrayMode();
      }
    });

    mainWindow.on('closed', () => {
      mainWindow = null;
      updateTrayMenu();
    });

    createAppMenu();
  }

  function createAppMenu() {
    const template = [
      {
        label: 'File',
        submenu: [
          {
            label: 'Mode Hemat RAM (Simpan ke System Tray)',
            accelerator: 'CmdOrCtrl+M',
            click: () => enterLowRamTrayMode()
          },
          { type: 'separator' },
          {
            label: 'Buka OBS Multi-Chat Dock di Browser',
            click: () => shell.openExternal(dockUrl)
          },
          {
            label: 'Buka OBS Overlay di Browser',
            click: () => shell.openExternal(overlayUrl)
          },
          { type: 'separator' },
          {
            label: 'Salin Link OBS Overlay',
            click: () => {
              clipboard.writeText(overlayUrl);
              if (mainWindow && !mainWindow.isDestroyed()) {
                dialog.showMessageBox(mainWindow, {
                  type: 'info',
                  title: 'Link Disalin',
                  message: 'Link OBS Overlay berhasil disalin ke clipboard:\n' + overlayUrl
                });
              }
            }
          },
          {
            label: 'Salin Link OBS Dock',
            click: () => {
              clipboard.writeText(dockUrl);
              if (mainWindow && !mainWindow.isDestroyed()) {
                dialog.showMessageBox(mainWindow, {
                  type: 'info',
                  title: 'Link Disalin',
                  message: 'Link OBS Custom Dock berhasil disalin ke clipboard:\n' + dockUrl
                });
              }
            }
          },
          { type: 'separator' },
          {
            label: 'Keluar Sepenuhnya',
            accelerator: 'CmdOrCtrl+Q',
            click: () => {
              isQuitting = true;
              app.quit();
            }
          }
        ]
      },
      {
        label: 'Tampilan',
        submenu: [
          { role: 'reload', label: 'Muat Ulang (Reload)' },
          { role: 'forceReload', label: 'Paksa Muat Ulang' },
          { type: 'separator' },
          { role: 'resetZoom', label: 'Ukuran Normal' },
          { role: 'zoomIn', label: 'Perbesar' },
          { role: 'zoomOut', label: 'Perkecil' },
          { type: 'separator' },
          { role: 'togglefullscreen', label: 'Layar Penuh (Fullscreen)' },
          { role: 'toggleDevTools', label: 'Developer Tools' }
        ]
      },
      {
        label: 'Bantuan',
        submenu: [
          {
            label: 'Panduan Pasang di OBS Studio',
            click: () => {
              if (!mainWindow || mainWindow.isDestroyed()) return;
              dialog.showMessageBox(mainWindow, {
                type: 'info',
                title: 'Panduan OBS Studio',
                message: 'Cara Menggunakan di OBS Studio:\n\n' +
                  '1. OBS Live Chat Dock:\n' +
                  '   Buka OBS -> Menu Docks -> Custom Browser Docks...\n' +
                  '   Beri nama: "Vexora Chat"\n' +
                  `   Masukkan URL: ${dockUrl}\n\n` +
                  '2. OBS Overlay (Chat / Gift Alerts / Goals):\n' +
                  '   Di OBS Sources -> Klik (+) -> Browser\n' +
                  `   Masukkan URL: ${overlayUrl}\n` +
                  '   Width: 1920, Height: 1080, centang "Shutdown source when not visible"'
              });
            }
          },
          {
            label: 'Tentang Vexora Stream',
            click: () => {
              if (!mainWindow || mainWindow.isDestroyed()) return;
              dialog.showMessageBox(mainWindow, {
                type: 'info',
                title: 'Tentang Vexora Stream',
                message: 'Vexora Stream v1.1.0 (Ultra-Light Edition)\nUnified Streaming Suite untuk TikTok LIVE + YouTube Live + Twitch Live simultan.\n\n© 2026 Vexora Studios.'
              });
            }
          }
        ]
      }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    } else {
      createMainWindow();
    }
  });

  app.whenReady().then(() => {
    setupSystemTray();
    createMainWindow();

    app.on('activate', () => {
      if (!mainWindow || mainWindow.isDestroyed()) createMainWindow();
    });
  });

  // Pastikan saat installer upgrade atau sistem meminta quit, aplikasi benar-benar tertutup rapi (tidak tertahan di Tray)
  app.on('before-quit', () => {
    isQuitting = true;
  });

  // Jangan matikan server jika hanya menutup window ke System Tray
  app.on('window-all-closed', () => {
    if (isQuitting || !tray) {
      app.quit();
    }
  });
}
