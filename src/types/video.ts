export interface DisplayConfig {
    from: number;
    to: number;
}

export interface Clip {
    id: string;
    type: 'Text' | 'Image' | 'Video' | 'Audio';
    left: number;
    top: number;
    width: number;
    height: number;
    angle: number;
    zIndex: number;
    opacity: number;
    flip: any;
    text?: string;
    src?: string;
    display?: DisplayConfig;
    trim?: DisplayConfig;
}

export interface Settings {
    width: number;
    height: number;
    fps: number;
    bgColor: string;
    duration?: number;
}

export interface VideoConfig {
    clips: Clip[];
    settings: Settings;
    outputFile?: string;
}