# Render video from server 🎬

A powerful server-side video rendering engine built with **Node.js**, utilizing **Fabric.js** for canvas composition and **Mediabunny** for high-performance WebCodecs-based export.

## 🚀 Features
- **Dynamic Text & Images:** Full Fabric.js support for overlays.
- **Video Overlays:** Place video clips on top of the main composition.
- **Audio Synchronization:** Professional audio track handling and trimming.
- **Server-Side:** Runs completely headless in a Node.js environment.

## 🛠️ Tech Stack
- [Mediabunny](https://github.com/mediabunny) - Core video/audio processing.
- [Fabric.js](http://fabricjs.com/) - Canvas-based object manipulation.
- [TypeScript](https://www.typescriptlang.org/) - Type safety and better DX.

## 📦 Installation
```bash
npm install
```

## 🎞️ Usage
1. Configure your clips in `src/index.ts`.
2. Run the renderer:
```bash
npm start
```# headless-video-composer
