export interface CanvasItem {
    id: string;
    label?: string;
    isVisible?: boolean;
    isLocked?: boolean;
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
    zIndex?: number;
    style: {
        fontSize?: number;
        fontWeight?: number;
        fontFamily?: string;
        color?: string;
        backgroundColor?: string;
        borderRadius?: string;
        padding?: string;
        lineHeight?: string | number;
        letterSpacing?: string;
        border?: string;
        boxShadow?: string;
        textAlign?: 'left' | 'center' | 'right' | 'justify';
    };
}

export interface CustomizationUpdate {
    fontSize?: number;
    fontWeight?: number;
    fontFamily?: string;
    color?: string;
    backgroundColor?: string;
    borderRadius?: string;
    lineHeight?: string | number;
    letterSpacing?: string;
    border?: string;
    boxShadow?: string;
    textAlign?: 'left' | 'center' | 'right' | 'justify';
    strokeColor?: string;
    strokeWidth?: number;
}


export interface LockInfo {
    socketId: string;
    username: string;
}

export type LockOwner = LockInfo | null;
