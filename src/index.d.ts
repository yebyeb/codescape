export type TimeOfDay = 'day' | 'sunrise' | 'sunset';
export interface RenderOptions { time?: TimeOfDay; seed?: number; idPrefix?: string; }
export declare const SCENES: string[];
export declare const TIMES_OF_DAY: TimeOfDay[];
/** Returns a 375x812 SVG document string. */
export declare function renderLandscape(scene: string, opts?: RenderOptions): string;
