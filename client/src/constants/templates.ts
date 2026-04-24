import { CanvasItem } from "../types";

export const TEMPLATES: Record<string, Partial<CanvasItem>[]> = {
    'Presentation': [
        { type: 'text', text: 'PROJECT PROPOSAL', x: 50, y: 50, style: { fontSize: 44, fontWeight: 800, color: '#1a1a1a' } },
        { type: 'text', text: 'Prepared by Team Alpha', x: 50, y: 120, style: { fontSize: 18, fontWeight: 400, color: '#666' } },
        { type: 'shape', shape: 'rect', x: 50, y: 160, width: 400, height: 4, style: { backgroundColor: '#8B3DFF' } },
        { type: 'text', text: 'Executive Summary', x: 50, y: 200, style: { fontSize: 24, fontWeight: 600 } },
        { type: 'text', text: 'This presentation outlines the key milestones and objectives for the upcoming quarter...', x: 50, y: 240, width: 400, style: { fontSize: 14, fontWeight: 400 } }
    ],
    'Logo': [
        { type: 'shape', shape: 'circle', x: 150, y: 100, width: 200, height: 200, style: { backgroundColor: '#8B3DFF' } },
        { type: 'text', text: 'CANVA', x: 180, y: 170, style: { fontSize: 32, fontWeight: 900, color: 'white' } },
        { type: 'text', text: 'CLONE', x: 210, y: 210, style: { fontSize: 14, fontWeight: 400, color: 'white' } }
    ],
    'Poster': [
        { type: 'shape', shape: 'rect', x: 0, y: 0, width: 500, height: 500, style: { backgroundColor: '#fdfbff' } },
        { type: 'text', text: 'MUSIC FESTIVAL', x: 50, y: 50, style: { fontSize: 50, fontWeight: 900, color: '#ff4b2b' } },
        { type: 'text', text: 'SUMMER 2026', x: 50, y: 110, style: { fontSize: 20, fontWeight: 600, color: '#333' } },
        { type: 'shape', shape: 'rect', x: 50, y: 140, width: 400, height: 300, style: { backgroundColor: '#eee', borderRadius: '10px' } },
        { type: 'text', text: 'Live at Central Park', x: 50, y: 450, style: { fontSize: 18, fontWeight: 500 } }
    ],
    'Flyer': [
        { type: 'text', text: 'FOR SALE', x: 50, y: 30, style: { fontSize: 60, fontWeight: 900, color: '#4CAF50' } },
        { type: 'text', text: 'Modern Apartment in Downtown', x: 50, y: 100, style: { fontSize: 20, fontWeight: 600 } },
        { type: 'shape', shape: 'rect', x: 50, y: 140, width: 400, height: 200, style: { backgroundColor: '#f5f5f5', borderRadius: '8px' } },
        { type: 'text', text: 'Contact: 555-0199', x: 280, y: 360, style: { fontSize: 18, fontWeight: 700 } }
    ]
};
