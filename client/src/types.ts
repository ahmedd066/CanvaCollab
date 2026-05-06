export interface CanvasItem {
    id: string;
    type: 'text' | 'image' | 'element' | 'shape' | 'path';
    text?: string;
    src?: string; 
    shape?: 'rect' | 'circle' | 'triangle'; 
    points?: { x: number; y: number }[]; // For paths
    strokeColor?: string;
    strokeWidth?: number;
    x: number;
    y: number;
    width?: number;
    height?: number;
    style: {
        fontSize?: number;
        fontWeight?: number;
        fontFamily?: string;
        color?: string;
        backgroundColor?: string;
        borderRadius?: string;
        padding?: string;
    };
}

export interface CustomizationUpdate {
    fontSize?: number;
    fontWeight?: number;
    fontFamily?: string;
    color?: string;
    backgroundColor?: string;
    borderRadius?: string;
    strokeColor?: string;
    strokeWidth?: number;
}


export interface LockInfo {
    socketId: string;
    username: string;
}

export type LockOwner = LockInfo | null;
