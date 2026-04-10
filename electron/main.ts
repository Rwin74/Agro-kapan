import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { randomUUID } from 'crypto';

// Electron is running in dev mode if NOT packed
const isDev = process.env.NODE_DEV === 'development' || !app.isPackaged;

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 600,
    title: 'AGRO-KAPAN',
    backgroundColor: '#0a0a0a', // Dark theme background
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // For simplicity in MVP, we can enable node in renderer.
      // But best practice is preload:
      // preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (isDev) {
    // Vite dev server URL
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // Built dist
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/** 
 * IPC Handlers for Node API integration (HWID, SQLite dummy)
 */

// HWID Simulator - Returns a dummy MAC/Board ID for licensing
ipcMain.handle('get-hwid', async () => {
  // Normally you'd use a node WMI package or machine-id here
  return `HWID-` + randomUUID().substring(0, 18).toUpperCase();
});

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
