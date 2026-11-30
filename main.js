/**
 * Vexora Stream v1.1.1 - Desktop Application (Electron Main Process)
 * Standalone Desktop App (.exe) dengan System Tray Low-RAM Mode:
 * Saat jendela ditutup, Chromium Renderer dihancurkan (~200+ MB RAM bebas)
 * sementara server OBS port 3333 & koneksi Live tetap berjalan di latar belakang.
 */

const { app, BrowserWindow, Menu, Tray, nativeImage, shell, dialog, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const APP_VERSION = require('./package.json').version || '1.1.1';

// Cegah multi-instance (hanya 1 instance Vexora Stream yang berjalan)
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  let mainWindow = null;
  let tray = null;
  let isQuitting = false;
  let trayNoticeShown = false;

  // Pastikan folder data user writable di %APPDATA% (aman saat auto-upgrade installer)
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
  const iconPath = path.join(__dirname, 'assets', 'icon.ico');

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

  function reopenStudioWindow() {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    } else {
      createMainWindow();
    }
  }

  function createSystemTray() {
    if (tray) return;
    try {
      const trayImg = fs.existsSync(iconPath)
        ? nativeImage.createFromPath(iconPath)
        : nativeImage.createEmpty();
      tray = new Tray(trayImg);
      tray.setToolTip(`Vexora Stream v${APP_VERSION} — Server OBS Aktif (Port 3333)`);

      const updateTrayMenu = () => {
        const contextMenu = Menu.buildFromTemplate([
          {
            label: 'Buka Vexora Studio',
            click: () => reopenStudioWindow()
          },
          { type: 'separator' },
          {
            label: 'Salin Link OBS All-in-One Overlay',
            click: () => clipboard.writeText(overlayUrl)
          },
          {
            label: 'Salin Link OBS Custom Dock',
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
      };

      updateTrayMenu();
      tray.on('click', () => reopenStudioWindow());
      tray.on('double-click', () => reopenStudioWindow());
    } catch (err) {
      console.warn('[Main] Gagal membuat System Tray:', err.message);
      tray = null;
    }
  }

  async function createMainWindow() {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
      mainWindow.focus();
      return;
    }

    mainWindow = new BrowserWindow({
      width: 1340,
      height: 860,
      minWidth: 960,
      minHeight: 650,
      title: `Vexora Stream v${APP_VERSION} — Unified Live & Donation Suite`,
      icon: fs.existsSync(iconPath) ? iconPath : undefined,
      backgroundColor: '#0B0D14',
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        backgroundThrottling: true
      }
    });

    await waitForLocalServer();
    if (!mainWindow || mainWindow.isDestroyed()) return;
    mainWindow.loadURL(serverUrl);

    mainWindow.once('ready-to-show', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.show();
      }
    });

    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('http:') || url.startsWith('https:')) {
        shell.openExternal(url);
      }
      return { action: 'deny' };
    });

    // System Tray Low-RAM Mode:
    // Menutup jendela menghancurkan Chromium Renderer (~200+ MB RAM bebas)
    // sementara server OBS port 3333 tetap menyala di System Tray!
    mainWindow.on('close', (event) => {
      if (!isQuitting && tray) {
        event.preventDefault();
        const winToDestroy = mainWindow;
        mainWindow = null;
        winToDestroy.destroy();

        if (!trayNoticeShown && typeof tray.displayBalloon === 'function') {
          trayNoticeShown = true;
          try {
            tray.displayBalloon({
              iconType: 'info',
              title: 'Vexora Stream — Mode Hemat RAM Aktif',
              content: 'Jendela Studio ditutup untuk menghemat ~200MB RAM. Server OBS Port 3333 & Live Engine tetap aktif di System Tray!'
            });
          } catch (_) {}
        }
      }
    });

    createAppMenu();
  }

  function createAppMenu() {
    const template = [
      {
        label: 'File',
        submenu: [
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
            label: 'Masuk ke System Tray (Hemat RAM)',
            click: () => {
              if (mainWindow && !mainWindow.isDestroyed() && tray) {
                const win = mainWindow;
                mainWindow = null;
                win.destroy();
              }
            }
          },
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
              if (mainWindow && !mainWindow.isDestroyed()) {
                dialog.showMessageBox(mainWindow, {
                  type: 'info',
                  title: 'Panduan OBS Studio',
                  message:
                    'Cara Menggunakan di OBS Studio:\n\n' +
                    '1. OBS Live Chat Dock:\n' +
                    '   Buka OBS -> Menu Docks -> Custom Browser Docks...\n' +
                    '   Beri nama: "Vexora Chat"\n' +
                    `   Masukkan URL: ${dockUrl}\n\n` +
                    '2. OBS Overlay (Chat / Gift Alerts / Goals):\n' +
                    '   Di OBS Sources -> Klik (+) -> Browser\n' +
                    `   Masukkan URL: ${overlayUrl}\n` +
                    '   Width: 1920, Height: 1080'
                });
              }
            }
          },
          {
            label: 'Tentang Vexora Stream',
            click: () => {
              if (mainWindow && !mainWindow.isDestroyed()) {
                dialog.showMessageBox(mainWindow, {
                  type: 'info',
                  title: 'Tentang Vexora Stream',
                  message:
                    `Vexora Stream v${APP_VERSION}\n` +
                    'Unified Multi-Live (TikTok + YouTube + Twitch) & Indonesian Donation Suite (Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, KaryaKarsa).\n\n' +
                    '© 2026 Vexora Studios.'
                });
              }
            }
          }
        ]
      }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }

  app.on('before-quit', () => {
    isQuitting = true;
  });

  app.on('second-instance', () => {
    reopenStudioWindow();
  });

  app.whenReady().then(() => {
    createSystemTray();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  });

  // Tetap hidup di System Tray saat jendela ditutup (kecuali user klik Keluar Sepenuhnya)
  app.on('window-all-closed', () => {
    if (isQuitting || !tray) {
      isQuitting = true;
      app.quit();
    }
  });
}
