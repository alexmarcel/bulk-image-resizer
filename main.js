const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const processBatch = require('./processor');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    backgroundColor: '#242424',
    title: "Bulk Image Resizer"
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// IPC Handler: select files
ipcMain.handle('dialog:openFiles', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Select Images',
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'bmp', 'gif'] }
    ]
  });
  if (canceled) return [];
  return filePaths;
});

// IPC Handler: select directory
ipcMain.handle('dialog:openDirectory', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Select Folder',
    properties: ['openDirectory']
  });
  if (canceled) return null;
  return filePaths[0]; // Requesting one directory
});

// IPC Handler: select output directory and get its path
ipcMain.handle('dialog:openOutputDir', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Select Output Directory',
    properties: ['openDirectory', 'createDirectory']
  });
  if (canceled) return null;
  return filePaths[0];
});

// IPC Handler: Process images
ipcMain.handle('process:start', async (event, args) => {
  const { files, outputDir, maxSize, quality, outFormat } = args;
  
  // A callback that will stream progress back to renderer
  const progressCallback = (filepath, success, msg) => {
    event.sender.send('process:progress', { filepath, success, msg });
  };
  
  try {
    const results = await processBatch(files, outputDir, maxSize, quality, outFormat, progressCallback);
    // return successes
    return results.filter(r => r).length;
  } catch(error) {
    console.error("Batch processing error:", error);
    return 0;
  }
});
