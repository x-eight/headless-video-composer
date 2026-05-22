<p align="center">
  <h1 align="center">Headless Video Composer 🎬</h1>
  <p align="center">
    A server-side video composition engine for Node.js — compose videos programmatically using JSON configurations with full support for images, video overlays, text, and audio tracks.
  </p>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#how-it-works">How It Works</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#configuration">Configuration</a> •
  <a href="#api-reference">API Reference</a> •
  <a href="#license">License</a>
</p>

---

## Features

- **🖼️ Image Layers** — Place background images or overlays with precise positioning, scaling, and rotation.
- **🎥 Video Overlays** — Embed video clips with trimming, timeline control, and alpha compositing.
- **✏️ Dynamic Text** — Add text layers via Fabric.js with full styling support (fonts, colors, positioning).
- **🔊 Audio Sync** — Mix multiple audio tracks with trim and timeline alignment for professional output.
- **⏱️ Timeline System** — Each clip has independent `display` (when it appears) and `trim` (source segment) controls in milliseconds.
- **🖥️ Fully Headless** — Runs entirely on the server with no browser, GPU, or display required.
- **📦 Single MP4 Output** — Produces ready-to-use H.264 + AAC MP4 files via WebCodecs.

## How It Works

```
JSON Config → Fabric.js Canvas (per frame) → WebCodecs Encoder → MP4 Output
```

1. **Parse** — A `VideoConfig` JSON defines canvas size, FPS, duration, and an array of clips.
2. **Compose** — For each frame, clips are layered onto a Fabric.js `StaticCanvas` based on z-index and timeline visibility.
3. **Encode** — Each composed frame is fed to a WebCodecs encoder (via [Mediabunny](https://github.com/nickaroot/mediabunny)) and muxed into an MP4 container.
4. **Audio** — Audio tracks are decoded, trimmed, time-shifted, and muxed in sync with video.

## Tech Stack

| Technology | Role |
|---|---|
| [Mediabunny](https://github.com/nickaroot/mediabunny) | WebCodecs-based video/audio encoding & muxing |
| [Fabric.js](http://fabricjs.com/) | Server-side canvas composition (`fabric/node`) |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe configuration and rendering logic |
| [Node.js](https://nodejs.org/) | Runtime environment (headless) |

## Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **pnpm** (recommended) or npm

### Installation

```bash
git clone https://github.com/nickaroot/headless-video-composer.git
cd headless-video-composer
pnpm install
```

### Add Your Assets

Place your media files in `src/files/`:

```
src/files/
├── background.png    # Background image
├── clip.mp4          # Video overlay
└── music.mp3         # Audio track
```

### Run

```bash
pnpm dev
```

The output file (`output.mp4`) will be generated in the project root.

## Configuration

The video composition is defined by a `VideoConfig` object with two main sections:

### Settings

```typescript
settings: {
    width: 720,        // Canvas width in pixels
    height: 1280,      // Canvas height in pixels
    fps: 30,           // Frames per second
    bgColor: '#000000', // Background fill color
    duration: 5000     // Total duration in milliseconds
}
```

### Clips

Each clip in the `clips` array represents a layer in the composition:

```typescript
{
    id: 'bg-image',           // Unique identifier
    type: 'Image',            // 'Image' | 'Video' | 'Text' | 'Audio'
    src: 'background.png',    // Source file (resolved from src/files/)
    left: 400,                // X position (pixels)
    top: 400,                 // Y position (pixels)
    width: 720,               // Display width
    height: 1280,             // Display height
    angle: 0,                 // Rotation in degrees
    zIndex: 1,                // Layer order (higher = on top)
    opacity: 1,               // 0.0 to 1.0
    flip: null,               // Flip transform
    display: { from: 0, to: 5000 },   // Timeline visibility (ms)
    trim: { from: 2000, to: 5000 }    // Source trim range (ms) — Video/Audio only
}
```

### Clip Types

| Type | Description | Required Fields |
|---|---|---|
| `Image` | Static image layer | `src` |
| `Video` | Video overlay with optional trim | `src`, optionally `trim` |
| `Text` | Text rendered via Fabric.js | `text` |
| `Audio` | Audio track (no visual) | `src`, optionally `trim` |

## API Reference

### `renderVideo(config: VideoConfig): Promise<void>`

The main entry point. Accepts a `VideoConfig` object and renders the composition to an MP4 file.

```typescript
import { renderVideo } from './core/renderer';

await renderVideo({
    settings: { width: 1920, height: 1080, fps: 30, bgColor: '#000', duration: 10000 },
    outputFile: 'my-video.mp4',
    clips: [ /* ... */ ]
});
```

## Project Structure

```
src/
├── index.ts           # Entry point & sample configuration
├── core/
│   └── renderer.ts    # Main rendering loop (Fabric.js + WebCodecs)
├── types/
│   └── video.ts       # TypeScript interfaces (Clip, VideoConfig, Settings)
├── utils/
│   └── polyfills.ts   # WebCodecs polyfills for Node.js
└── files/             # Media assets directory (git-ignored)
    ├── background.png
    ├── clip.mp4
    └── music.mp3
```

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
