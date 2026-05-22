
import { polyfillWebCodecsApi } from '../../node_modules/webcodecs-polyfill/dist/index.js';

export function setupPolyfills() {
    polyfillWebCodecsApi();

    const OriginalVideoFrame = (global as any).VideoFrame;
    if (OriginalVideoFrame) {
        (global as any).VideoFrame = class VideoFrame extends OriginalVideoFrame {
            constructor(data: any, init?: any) {
                if (data && typeof data.getContext === 'function' && typeof data.width === 'number' && typeof data.height === 'number') {
                    const ctx = data.getContext('2d');
                    const imgData = ctx.getImageData(0, 0, data.width, data.height);
                    const newInit = {
                        ...init,
                        format: 'RGBA',
                        codedWidth: data.width,
                        codedHeight: data.height
                    };
                    const pixelBuffer = new Uint8Array(imgData.data.buffer, imgData.data.byteOffset, imgData.data.byteLength);
                    super(pixelBuffer, newInit);
                } else {
                    super(data, init);
                }
            }
            static [Symbol.hasInstance](instance: any) {
                return instance && (instance instanceof OriginalVideoFrame);
            }
        };
    }
}