const { app, BrowserWindow, ipcMain, screen, Menu } = require('electron');
const fs = require('fs');
const path = require('path');
const { fetchUsage } = require('./usage');

// La API limita consultas seguidas (429): cada 5 min basta, el límite de 5 h se mueve despacio.
const W = 340, H = 116, EVERY_MS = 5 * 60_000;
const SIDES = { r: 'Borde derecho', l: 'Borde izquierdo' };
const THEMES = { 't-mono': 'Mono', 't-niebla': 'Niebla' };
const prefsFile = () => path.join(app.getPath('userData'), 'prefs.json');
// y = altura en el borde, de 0 (arriba) a 1 (abajo)
let prefs = { side: 'r', y: 0.68, theme: 't-mono', display: null };
let win, lastGood = null;

function loadPrefs() {
  try { Object.assign(prefs, JSON.parse(fs.readFileSync(prefsFile(), 'utf8'))); } catch {}
  if (!THEMES[prefs.theme]) prefs.theme = 't-mono';
  if (!SIDES[prefs.side]) prefs.side = 'r';
}
function savePrefs() { try { fs.writeFileSync(prefsFile(), JSON.stringify(prefs)); } catch {} }
const sendLayout = () => win.webContents.send('layout', { side: prefs.side, theme: prefs.theme });
const clamp = (v) => Math.max(0, Math.min(1, v));

function place(side, y, display) {
  const a = display.workArea;
  win.setBounds({
    x: side === 'r' ? a.x + a.width - W : a.x,
    y: Math.round(a.y + clamp(y) * (a.height - H)),
    width: W, height: H,
  });
  Object.assign(prefs, { side, y: clamp(y), display: display.id });
  savePrefs();
  sendLayout();
}

// Al soltarlo, se pega al borde izquierdo o derecho más cercano y conserva la altura.
function snap() {
  const b = win.getBounds();
  const d = screen.getDisplayNearestPoint({ x: b.x + W / 2, y: b.y + H / 2 });
  const a = d.workArea;
  place(b.x + W / 2 > a.x + a.width / 2 ? 'r' : 'l', (b.y - a.y) / (a.height - H), d);
}

// Si una consulta falla, se sigue mostrando el último dato bueno (guardado en disco, sobrevive reinicios).
const lastFile = () => path.join(app.getPath('userData'), 'last.json');
try { lastGood = JSON.parse(fs.readFileSync(lastFile(), 'utf8')); } catch {}
async function refresh() {
  const r = await fetchUsage();
  if (!r.error) { lastGood = r; try { fs.writeFileSync(lastFile(), JSON.stringify(r)); } catch {} }
  if (win) win.webContents.send('usage', r.error && lastGood ? lastGood : r);
}

// Un solo anillo aunque se abra dos veces (inicio de Windows + a mano).
if (!app.requestSingleInstanceLock()) app.exit(0);

app.whenReady().then(() => {
  loadPrefs();
  // Se re-apunta en cada arranque: al actualizar, el desinstalador borra la entrada de inicio de Windows.
  // Solo se omite si el usuario lo desmarcó en el menú.
  if (app.isPackaged && prefs.autostart !== false) app.setLoginItemSettings({ openAtLogin: true });
  win = new BrowserWindow({
    width: W, height: H, frame: false, transparent: true, resizable: false,
    skipTaskbar: true, hasShadow: false, focusable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  win.setAlwaysOnTop(true, 'screen-saver');
  // Windows le quita el "siempre delante" cuando otra ventana se pone encima (navegador, barra de tareas):
  // se vuelve a subir cada 2 s.
  setInterval(() => { if (!win.isDestroyed()) { win.setAlwaysOnTop(true, 'screen-saver'); win.moveTop(); } }, 2000);
  win.setIgnoreMouseEvents(true, { forward: true });
  win.webContents.once('did-finish-load', () => {
    const d = screen.getAllDisplays().find((x) => x.id === prefs.display) || screen.getPrimaryDisplay();
    place(prefs.side, prefs.y, d);
    refresh();
  });
  win.loadFile('index.html');
  setInterval(refresh, EVERY_MS);
  screen.on('display-metrics-changed', snap);

  ipcMain.on('hover', (_, over) => win.setIgnoreMouseEvents(!over, { forward: true }));
  ipcMain.on('drag', (_, { dx, dy }) => { const [x, y] = win.getPosition(); win.setPosition(x + dx, y + dy); });
  ipcMain.on('drop', snap);
  ipcMain.on('menu', () => {
    const d = screen.getDisplayMatching(win.getBounds());
    Menu.buildFromTemplate([
      { label: 'Color', submenu: Object.entries(THEMES).map(([k, label]) => ({
        label, type: 'radio', checked: prefs.theme === k, click: () => { prefs.theme = k; savePrefs(); sendLayout(); } })) },
      { label: 'Lado', submenu: Object.entries(SIDES).map(([k, label]) => ({
        label, type: 'radio', checked: prefs.side === k, click: () => place(k, prefs.y, d) })) },
      { label: 'Actualizar ahora', click: refresh },
      { label: 'Abrir al iniciar Windows', type: 'checkbox', checked: app.getLoginItemSettings().openAtLogin,
        click: (i) => { app.setLoginItemSettings({ openAtLogin: i.checked }); prefs.autostart = i.checked; savePrefs(); } },
    ]).popup({ window: win });
  });
});
