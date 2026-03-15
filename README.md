# 🎙️ VozLibre (VoiceText)

**VozLibre** es una aplicación de dictado por voz de código abierto, diseñada para ser rápida, privada y totalmente compatible con entornos **Linux Wayland** y X11. Utiliza la potencia de la IA local (**Whisper.cpp**) para transcribir tu voz sin enviar datos a la nube.

![VozLibre Interface](https://raw.githubusercontent.com/FernandoSFT/Voicetext/main/preview.png) *(Placeholder: Añade una captura de pantalla real aquí)*

## ✨ Características Principales

- **☁️ 100% Offline:** Toda la transcripción se realiza en tu equipo usando `whisper.cpp`. Máxima privacidad.
- **🚀 UI Mini-Bar:** Una interfaz "píldora" ultra-compacta y movible que no estorba en tu flujo de trabajo.
- **🐧 Compatibilidad Wayland:** Servidor HTTP local integrado para permitir atajos de teclado globales incluso en Ubuntu/Wayland.
- **⌨️ Simulación de Teclado:** Escribe automáticamente el texto transcrito en cualquier aplicación activa (navegador, Word, terminal, etc.).
- **📋 Historial y Copia Rápida:** Accede a tus últimas transcripciones y cópialas al portapapeles con un clic.
- **📊 Logs en Tiempo Real:** Visor de logs integrado para depuración rápida.

## 🛠️ Instalación

### Requisitos Previos

- **Node.js** (v18+)
- **FFmpeg** (para la conversión de audio)
- **xdotool** (para la simulación de escritura en Linux)
- **g++/make/cmake** (para compilar el motor de Whisper local)

```bash
sudo apt update
sudo apt install ffmpeg xdotool build-essential cmake
```

### Configuración del Proyecto

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/FernandoSFT/Voicetext.git
   cd Voicetext
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Compilar el motor Whisper:**
   ```bash
   cd whisper
   make
   ```

4. **Descargar el modelo (Español):**
   ```bash
   bash ./models/download-ggml-model.sh base
   ```

## 🚀 Uso

Inicia la aplicación en modo desarrollo:
```bash
npm run dev
```

### Atajo de Teclado (Linux Wayland)
Dado que Wayland bloquea los atajos globales, configura uno nativo en tu sistema (Configuración -> Teclado -> Atajos):
- **Comando:** `curl http://127.0.0.1:15321/toggle`
- **Atajo sugerido:** `Super + V` o `Ctrl + Shift + V`

## 📂 Estructura del Proyecto

- `electron/`: Proceso principal, servidor de comandos y lógica de Whisper.
- `src/`: Interfaz de usuario construida con React + Vite.
- `whisper/`: Submódulo o código fuente del motor de IA.

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

---
Desarrollado con ❤️ para la comunidad de Linux.
