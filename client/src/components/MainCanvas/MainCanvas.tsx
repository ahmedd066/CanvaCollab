import './MainCanvas.css'
import DraggableComponent from '../DraggableComponent/DraggableComponent';
import { useRef, memo, useState } from 'react';
import { CanvasItem } from '../../types';

type MainCanvasProps = {
    items: CanvasItem[];
    onUpdateItem: (item: CanvasItem, immediate?: boolean) => void;
    onAddItem: (item: Partial<CanvasItem>) => void;
    isLocked: boolean;
    isMyLock: boolean;
    onAcquireLock: () => void;
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onDeleteItem: (id: string) => void;
    lockOwnerName?: string;
    drawingMode: string | null;
    zoom: number;
}

const MainCanvas = memo(({ 
    items, 
    onUpdateItem,
    onAddItem,
    isLocked, 
    isMyLock, 
    onAcquireLock,
    selectedId,
    onSelect,
    onDeleteItem,
    lockOwnerName,
    drawingMode,
    zoom
}: MainCanvasProps) => {
    const mainCanvasRef = useRef<HTMLDivElement | null>(null)
    const [isDrawing, setIsDrawing] = useState(false);
    const [currentPath, setCurrentPath] = useState<{ x: number, y: number }[]>([]);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (drawingMode) {
            if (isLocked && !isMyLock) {
                console.warn("Canvas is locked by another user");
                return;
            }
            
            // If not locked, or it's my lock, start drawing
            if (!isMyLock) {
                onAcquireLock();
            }
            
            setIsDrawing(true);
            const rect = mainCanvasRef.current?.getBoundingClientRect();
            if (rect) {
                setCurrentPath([{ x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom }]);
            }
        } else {
            onSelect(null);
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDrawing) return;
        const rect = mainCanvasRef.current?.getBoundingClientRect();
        if (rect) {
            const newPoint = { x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom };
            const lastPoint = currentPath[currentPath.length - 1];
            const dist = Math.sqrt(Math.pow(newPoint.x - lastPoint.x, 2) + Math.pow(newPoint.y - lastPoint.y, 2));
            
            if (dist > 3) {
                setCurrentPath(prev => [...prev, newPoint]);
            }
        }
    };

    const handleMouseUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentPath.length < 2) {
            setCurrentPath([]);
            return;
        }

        const minX = Math.min(...currentPath.map(p => p.x));
        const minY = Math.min(...currentPath.map(p => p.y));
        const maxX = Math.max(...currentPath.map(p => p.x));
        const maxY = Math.max(...currentPath.map(p => p.y));

        const brush = {
            pen: { color: '#000', width: 2 },
            marker: { color: '#8B3DFF', width: 8 },
            pencil: { color: '#444', width: 1 }
        }[drawingMode as 'pen' | 'marker' | 'pencil'] || { color: '#000', width: 2 };

        onAddItem({
            type: 'path',
            points: currentPath.map(p => ({ x: p.x - minX, y: p.y - minY })),
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
            strokeColor: brush.color,
            strokeWidth: brush.width
        });
        setCurrentPath([]);
    };

    return ( 
        <div 
            className="main-canvas" 
            ref={mainCanvasRef} 
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{ 
                cursor: isLocked && !isMyLock ? 'not-allowed' : (drawingMode ? 'crosshair' : 'default'),
                zoom: zoom
            } as React.CSSProperties}
        >
            {items.map(item => (
                <DraggableComponent 
                    key={item.id} 
                    canvasRef={mainCanvasRef}
                    item={item}
                    onUpdate={onUpdateItem}
                    isLocked={isLocked || !!drawingMode}
                    isMyLock={isMyLock}
                    onAcquireLock={onAcquireLock}
                    isSelected={selectedId === item.id}
                    onSelect={() => onSelect(item.id)}
                    onDelete={onDeleteItem}
                    lockOwnerName={lockOwnerName}
                    zoom={zoom}
                />
            ))}

            {isDrawing && (
                <svg className="drawing-preview" style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    width: '100%', 
                    height: '100%', 
                    pointerEvents: 'none',
                    zIndex: 200 
                }}>
                    <path
                        d={`M ${currentPath.map(p => `${p.x},${p.y}`).join(' L ')}`}
                        fill="none"
                        stroke={drawingMode === 'marker' ? '#8B3DFF' : '#000'}
                        strokeWidth={drawingMode === 'marker' ? 8 : 2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            )}
        </div>
     );
});

export default MainCanvas;