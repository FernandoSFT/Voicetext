import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, Notification, session, screen } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { exec } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import http from 'node:http'
import { logger } from './logger'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

process.env.DIST = path.join(__dirname, '../dist')
process.env.VITE_PUBLIC = app.isPackaged ? process.env.DIST : path.join(process.env.DIST, '../public')

let win: BrowserWindow | null
let isRecording = false

// Dimensiones ajustadas para ser aún más mini
const MINI_W = 280, MINI_H = 38
const EXPANDED_W = 280, EXPANDED_H = 300

function sendToUI(channel: string, ...args: any[]) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, ...args)
}

function createWindow() {
  const { width: screenW } = screen.getPrimaryDisplay().workAreaSize

  win = new BrowserWindow({
    width: MINI_W,
    height: MINI_H,
    x: Math.round((screenW - MINI_W) / 2),
    y: 12,
    show: true,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true, // Habilitar resizable ayuda al arrastre en algunos WMs de Linux
    hasShadow: false, 
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      backgroundThrottling: false
    },
  })

  // En Linux, a veces el "alwaysOnTop" se pierde al minimizar/maximizar
  win.setAlwaysOnTop(true, 'screen-saver')

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL as string)
  } else {
    win.loadFile(path.join(process.env.DIST as string, 'index.html'))
  }
}

app.whenReady().then(() => {
  session.defaultSession.setPermissionCheckHandler((_wc, perm) => perm === 'media')
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(perm === 'media'))

  createWindow()

  // Servidor HTTP para atajos
  http.createServer((req, res) => {
    if (req.url === '/toggle') {
      sendToUI('toggle-dictation')
      res.writeHead(200); res.end('OK')
    } else {
      res.writeHead(404); res.end('Not Found')
    }
  }).listen(15321, '127.0.0.1')

  // Handlers
  ipcMain.on('resize-panel', (_ev, expanded: boolean) => {
    if (!win) return
    if (expanded) {
      win.setSize(EXPANDED_W, EXPANDED_H)
    } else {
      win.setSize(MINI_W, MINI_H)
    }
  })

  ipcMain.on('recording-state-changed', (_ev, state: boolean) => {
    isRecording = state
    new Notification({ 
      title: 'VozLibre', 
      body: isRecording ? '🎙️ Grabando...' : '⏹️ Procesando...',
      silent: true 
    }).show()
  })

  ipcMain.on('quit-app', () => app.quit())

  // Whisper Logic (Simplificada para brevedad, sigue igual que antes)
  ipcMain.on('process-audio', async (_ev, arrayBuffer: ArrayBuffer) => {
    const ts = Date.now()
    const tempWebm = path.join(os.tmpdir(), `vl_${ts}.webm`)
    const tempWav = path.join(os.tmpdir(), `vl_${ts}.wav`)
    fs.writeFileSync(tempWebm, Buffer.from(arrayBuffer))

    const appPath = app.isPackaged ? process.resourcesPath : app.getAppPath()
    const whisperExe = path.join(appPath, 'whisper', 'build', 'bin', 'whisper-cli')
    const whisperModel = path.join(appPath, 'whisper', 'models', 'ggml-base.bin')

    exec(`ffmpeg -y -i "${tempWebm}" -ar 16000 -ac 1 -c:a pcm_s16le "${tempWav}"`, (err) => {
      if (err) return
      exec(`"${whisperExe}" -m "${whisperModel}" -f "${tempWav}" -l es -nt`, (errW, stdout) => {
        if (errW) return
        const cleanText = stdout.split('\n')
          .filter(l => !l.startsWith('whisper_') && !l.startsWith('system_info'))
          .map(l => l.replace(/\[.*?\]/g, '').trim())
          .join(' ').replace(/\s+/g, ' ').trim()

        if (cleanText) {
          sendToUI('transcription-result', cleanText)
          exec(`xdotool type --clearmodifiers "${cleanText} "`)
        }
        try { fs.unlinkSync(tempWebm); fs.unlinkSync(tempWav) } catch (_) {}
      })
    })
  })
})
