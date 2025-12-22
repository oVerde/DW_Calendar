const { app, BrowserWindow } = require('electron');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        title: "DW Calendar",
        autoHideMenuBar: true,
        webPreferences: {
            nodeIntegration: false, // Standard safety for web-hosted apps
            contextBridge: true
        }
    });

    // Automatically connects to the live department server as required
    mainWindow.loadURL('http://web-dev-grupo10.dei.uc.pt');

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.on('ready', createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});