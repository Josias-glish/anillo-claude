const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('anillo', {
  onUsage: (fn) => ipcRenderer.on('usage', (_, d) => fn(d)),
  onLayout: (fn) => ipcRenderer.on('layout', (_, d) => fn(d)),
  hover: (over) => ipcRenderer.send('hover', over),
  drag: (dx, dy) => ipcRenderer.send('drag', { dx, dy }),
  drop: () => ipcRenderer.send('drop'),
  menu: () => ipcRenderer.send('menu'),
});
