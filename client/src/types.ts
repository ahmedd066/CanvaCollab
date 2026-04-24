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
        color?: string;
        backgroundColor?: string;
        borderRadius?: string;
    };
}

export interface LockInfo {
    socketId: string;
    username: string;
}

export type LockOwner = LockInfo | null;
