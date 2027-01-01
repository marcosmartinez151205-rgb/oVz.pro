const path = require('path');
const { app, BrowserWindow, desktopCapturer, session } = require('electron');

const AUDIO_SISTEMA = process.platform === 'win32' ? { audio: 'loopback' } : {};

function habilitarCapturaPantalla() {
  session.defaultSession.setDisplayMediaRequestHandler(({ audioRequested }, responder) =>
    desktopCapturer.getSources({ types: ['screen'] })
      .then(([pantalla]) => pantalla ? { video: pantalla, ...(audioRequested && AUDIO_SISTEMA) } : null)
      .catch(() => null)
      .then(responder)
  );
}

function createWindow() {
  new BrowserWindow({ width: 800, height: 600 })
    .loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(() => {
  habilitarCapturaPantalla();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
