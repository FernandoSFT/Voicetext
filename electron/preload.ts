const { contextBridge, ipcRenderer } = require('electron')

const listeners = new Map<string, Map<any, any>>()

// Exponemos APIs seguras al proceso de renderizado (React)
contextBridge.exposeInMainWorld('ipcRenderer', {
  on: (channel: string, listener: (...args: any[]) => void) => {
    const wrapper = (_event: any, ...args: any[]) => listener(...args)
    if (!listeners.has(channel)) listeners.set(channel, new Map())
    const chanMap = listeners.get(channel)
    if (chanMap) chanMap.set(listener, wrapper)
    ipcRenderer.on(channel, wrapper)
  },
  off: (channel: string, listener: (...args: any[]) => void) => {
    const channelListeners = listeners.get(channel)
    if (channelListeners && channelListeners.has(listener)) {
      const wrapper = channelListeners.get(listener)
      ipcRenderer.removeListener(channel, wrapper)
      channelListeners.delete(listener)
    }
  },
  send: (channel: string, ...args: any[]) => {
    ipcRenderer.send(channel, ...args)
  },
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel)
  }
})
