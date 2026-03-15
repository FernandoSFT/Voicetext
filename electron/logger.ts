import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const logFilePath = path.join(os.homedir(), '.vozlibre', 'vozlibre.log')

// Asegurar que el directorio existe
const logDir = path.dirname(logFilePath)
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true })
}

export const logger = {
  info: (message: string) => log('INFO', message),
  error: (message: string, error?: any) => log('ERROR', message + (error ? ` - ${error}` : '')),
  warn: (message: string) => log('WARN', message),
  getLogPath: () => logFilePath
}

function log(level: string, message: string) {
  const timestamp = new Date().toISOString()
  const logMessage = `[${timestamp}] [${level}] ${message}\n`
  
  // Imprimir en consola para dev
  console.log(logMessage.trim())
  
  // Escribir en archivo
  try {
    fs.appendFileSync(logFilePath, logMessage)
  } catch (err) {
    console.error('No se pudo escribir en el archivo de log', err)
  }
}
