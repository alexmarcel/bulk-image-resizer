const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    openFiles: () => ipcRenderer.invoke('dialog:openFiles'),
    openDirectory: () => ipcRenderer.invoke('dialog:openDirectory'),
    openOutputDir: () => ipcRenderer.invoke('dialog:openOutputDir'),
    processImages: (options) => ipcRenderer.invoke('process:start', options),
    onProgress: (callback) => {
        // Wrapper will unpack args for the callback mapping
        ipcRenderer.on('process:progress', (_event, data) => callback(data));
    }
});
