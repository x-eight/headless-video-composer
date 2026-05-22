import { registerMediabunnyServer } from '@mediabunny/server';
import {
    Output,
    Mp4OutputFormat,
    FilePathTarget,
    CanvasSource,
    QUALITY_HIGH,
    Input,
    ALL_FORMATS,
    FilePathSource,
    VideoSampleSink,
    AudioSampleSource,
    AudioSampleSink,
} from 'mediabunny';
import fabric from 'fabric/node';
import * as fs from 'fs';
import * as path from 'path';
import { VideoConfig, Clip } from '../types/video';

registerMediabunnyServer();

export async function renderVideo(config: VideoConfig) {
    console.log("Initiating Fluid Composition...");

    const { settings, clips } = config;
    const fps = settings.fps;
    const durationSec = (settings.duration || 5000) / 1000;
    const totalFrames = Math.ceil(fps * durationSec);
    const outputFile = config.outputFile || 'output.mp4';

    const output = new Output({
        format: new Mp4OutputFormat(),
        target: new FilePathTarget(outputFile)
    });

    const fabricCanvas = new fabric.StaticCanvas("", { width: settings.width, height: settings.height });
    const nodeCanvas = fabricCanvas.getElement();
    const mainCtx = nodeCanvas.getContext('2d')!;
    const doc = nodeCanvas.ownerDocument;

    (global as any).HTMLCanvasElement = nodeCanvas.constructor;
    (global as any).CanvasRenderingContext2D = mainCtx.constructor;

    const videoSource = new CanvasSource(nodeCanvas, { codec: 'avc', bitrate: QUALITY_HIGH });
    output.addVideoTrack(videoSource);

    const fabricObjects = new Map<string, fabric.Object>();
    const videoResources: any[] = [];
    const audioResources: any[] = [];

    const sortedClips = [...clips].sort((a, b) => a.zIndex - b.zIndex);

    for (const clip of sortedClips) {
        if (clip.type === 'Text') {
            const text = new fabric.FabricText(clip.text || '', {
                left: clip.left, top: clip.top, originX: 'center', originY: 'center',
                fill: '#ffffff', fontSize: 40, angle: clip.angle, opacity: 0
            });
            fabricCanvas.add(text);
            fabricObjects.set(clip.id, text);
        }
        else if (clip.type === 'Image' && clip.src) {
            const data = fs.readFileSync(path.resolve(clip.src)).toString('base64');
            const imgEl = doc.createElement('img');
            imgEl.src = `data:image/png;base64,${data}`;
            await new Promise(r => imgEl.onload = r);
            const img = new fabric.FabricImage(imgEl, {
                left: clip.left, top: clip.top, angle: clip.angle, opacity: 0,
                scaleX: clip.width / imgEl.width, scaleY: clip.height / imgEl.height
            });
            fabricCanvas.add(img);
            fabricObjects.set(clip.id, img);
        }
        else if (clip.type === 'Video' && clip.src) {
            const input = new Input({ source: new FilePathSource(path.resolve(clip.src)), formats: ALL_FORMATS });
            const vTrack = await input.getPrimaryVideoTrack();
            if (vTrack) {
                const sink = new VideoSampleSink(vTrack);
                const tempCanvas = doc.createElement('canvas');
                tempCanvas.width = vTrack.displayWidth;
                tempCanvas.height = vTrack.displayHeight;
                videoResources.push({ clip, sink, tempCanvas, tempCtx: tempCanvas.getContext('2d')! });
            }
            const aTrack = await input.getPrimaryAudioTrack();
            if (aTrack) {
                const source = new AudioSampleSource({ codec: 'aac', bitrate: QUALITY_HIGH });
                output.addAudioTrack(source);
                audioResources.push({ source, sink: new AudioSampleSink(aTrack), clip });
            }
        }
        else if (clip.type === 'Audio' && clip.src) {
            const audioInput = new Input({ source: new FilePathSource(clip.src), formats: ALL_FORMATS });
            const aTrack = await audioInput.getPrimaryAudioTrack();
            if (aTrack) {
                const audioSource = new AudioSampleSource({
                    codec: 'aac', bitrate: QUALITY_HIGH,
                    sampleRate: aTrack.sampleRate, numberOfChannels: aTrack.numberOfChannels
                } as any);
                output.addAudioTrack(audioSource);
                audioResources.push({ source: audioSource, sink: new AudioSampleSink(aTrack), clip });
            }
        }
    }

    await output.start();

    console.log("Processing Video...");
    for (let i = 0; i < totalFrames; i++) {
        const timestamp = i / fps;
        const timeMs = timestamp * 1000;

        fabricCanvas.backgroundColor = settings.bgColor;
        fabricObjects.forEach((obj, id) => {
            const clip = clips.find(c => c.id === id);
            const isVisible = timeMs >= (clip?.display?.from || 0) && timeMs < (clip?.display?.to || 999999);
            obj.set({ opacity: isVisible ? (clip?.opacity ?? 1) : 0 });
        });
        fabricCanvas.renderAll();

        for (const vRes of videoResources) {
            const { clip, sink, tempCanvas, tempCtx } = vRes;
            const isVisible = timeMs >= (clip.display?.from || 0) && timeMs < (clip.display?.to || 999999);
            if (isVisible) {
                const playheadSec = ((timeMs - (clip.display?.from || 0)) + (clip.trim?.from || 0)) / 1000;
                const sample = await sink.getSample(playheadSec);
                if (sample) {
                    const imgData = tempCtx.createImageData(sample.codedWidth, sample.codedHeight);
                    await sample.copyTo(imgData.data, { format: 'RGBA' });
                    tempCtx.putImageData(imgData, 0, 0);
                    mainCtx.save();
                    mainCtx.globalAlpha = clip.opacity ?? 1;
                    mainCtx.drawImage(tempCanvas, clip.left, clip.top, clip.width, clip.height);
                    mainCtx.restore();
                    sample.close();
                }
            }
        }
        await videoSource.add(timestamp, 1 / fps);
        if (i % 30 === 0) console.log(`Progress: ${Math.round((i / totalFrames) * 100)}%`);
    }

    console.log("Synchronizing Audio...");
    for (const { source, sink, clip } of audioResources) {
        const displayFromSec = (clip.display?.from || 0) / 1000;
        const trimFromSec = (clip.trim?.from || 0) / 1000;
        const trimToSec = (clip.trim?.to || 999999) / 1000;

        for await (const sample of sink.samples()) {
            if (sample.timestamp < trimFromSec) { sample.close(); continue; }
            if (sample.timestamp > trimToSec) { sample.close(); break; }

            const finalTs = displayFromSec + (sample.timestamp - trimFromSec);
            if (finalTs > durationSec) { sample.close(); break; }

            const outSample = sample.clone();
            outSample.setTimestamp(finalTs);
            await source.add(outSample);
            outSample.close();
            sample.close();
        }
        source.close();
    }

    videoSource.close();
    await output.finalize();
    console.log("Composition finalized!");
}