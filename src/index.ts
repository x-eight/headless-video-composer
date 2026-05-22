import { setupPolyfills } from './utils/polyfills';
// Importante: Polyfills deben ir antes de cualquier otro import que use WebCodecs
setupPolyfills();

import * as path from 'path';
import { renderVideo } from './core/renderer';
import { VideoConfig } from './types/video';

// Resolve asset paths from the src/files directory
const filesDir = path.join(__dirname, 'files');
const asset = (filename: string) => path.join(filesDir, filename);

const sampleConfig: VideoConfig = {
    settings: {
        width: 720,
        height: 1280,
        fps: 30,
        bgColor: '#000000',
        duration: 5000 // 5 seconds
    },
    outputFile: 'output.mp4',
    clips: [
        {
            id: 'bg-image',
            type: 'Image',
            src: asset('background.png'),
            left: 400,
            top: 400,
            width: 720,
            height: 1280,
            angle: 0,
            zIndex: 1,
            opacity: 1,
            flip: null,
            display: { from: 0, to: 5000 }
        },
        {
            id: 'video-overlay',
            type: 'Video',
            src: asset('clip.mp4'),
            left: 360,
            top: 500,
            width: 360,
            height: 640,
            angle: 0,
            zIndex: 10,
            opacity: 1,
            flip: null,
            display: { from: 1000, to: 4000 },
            trim: { from: 2000, to: 5000 }
        },
        {
            id: 'main-text',
            type: 'Text',
            src: '',
            text: 'Generated with Mediabunny + Fabric.js',
            left: 360,
            top: 100,
            width: 600,
            height: 100,
            angle: 0,
            zIndex: 20,
            opacity: 1,
            flip: null,
            display: { from: 0, to: 5000 }
        },
        {
            id: 'bg-music',
            type: 'Audio',
            src: asset('music.mp3'),
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            angle: 0,
            zIndex: 0,
            opacity: 1,
            flip: null,
            display: { from: 2000, to: 7000 },
            trim: { from: 23000, to: 28000 }
        }
    ]
};

async function main() {
    try {
        await renderVideo(sampleConfig);
    } catch (error) {
        console.error("Error en el renderizado:", error);
    }
}

main();