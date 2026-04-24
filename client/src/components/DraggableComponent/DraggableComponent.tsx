import { useEffect, useState, useRef, memo } from 'react';
import './DraggableComponent.css'
import { CanvasItem } from '../../types';

interface DraggableProps {
    item: CanvasItem;
    canvasRef: React.RefObject<HTMLDivElement>;
    onUpdate: (item: CanvasItem, immediate?: boolean) => void;
    isLocked: boolean;
    isMyLock: boolean;
    onAcquireLock: () => void;
    isSelected: boolean;
    onSelect: () => void;
    lockOwnerName?: string;
}

const DraggableComponent = memo(({ 
    item, 
    canvasRef, 
    onUpdate, 
    isLocked, 
    isMyLock, 
    onAcquireLock,
    isSelected,
    onSelect,
    lockOwnerName
}: DraggableProps) => {
    const [isDraggable, setIsDraggable] = useState<boolean>(false)
    const [resizeDir, setResizeDir] = useState<string | null>(null)
    const [isEditing, setIsEditing] = useState<boolean>(false)
    
    // Store the initial dimensions when dragging/resizing starts
    const startRect = useRef<{ x: number, y: number, w: number, h: number } | null>(null);

    const draggableComponentRef = useRef<HTMLDivElement | null>(null)
    const textareaRef = useRef<HTMLTextAreaElement | null>(null)

    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus()
            textareaRef.current.select()
        }
    }, [isEditing])

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!canvasRef.current || !isMyLock || !startRect.current) return
            const canvasRect = canvasRef.current.getBoundingClientRect()
            const mouseX = e.clientX - canvasRect.x;
            const mouseY = e.clientY - canvasRect.y;

            // If resizing, only do resize math
            if (resizeDir) {
                const base = startRect.current;
                
                let newX = base.x;
                let newY = base.y;
                let newW = base.w;
                let newH = base.h;

                if (resizeDir === 'se') {
                    newW = Math.max(30, mouseX - base.x);
                    newH = Math.max(30, mouseY - base.y);
                } else if (resizeDir === 'sw') {
                    newW = Math.max(30, base.w + (base.x - mouseX));
                    newX = mouseX;
                    newH = Math.max(30, mouseY - base.y);
                } else if (resizeDir === 'ne') {
                    newW = Math.max(30, mouseX - base.x);
                    newH = Math.max(30, base.h + (base.y - mouseY));
                    newY = mouseY;
                } else if (resizeDir === 'nw') {
                    newW = Math.max(30, base.w + (base.x - mouseX));
                    newX = mouseX;
                    newH = Math.max(30, base.h + (base.y - mouseY));
                    newY = mouseY;
                }

                let newStyles = { ...item.style };
                if (item.type === 'text' && item.style.fontSize) {
                    const scale = newW / base.w;
                    newStyles.fontSize = Math.max(8, Math.round(item.style.fontSize * scale));
                }

                onUpdate({
                    ...item,
                    x: newX,
                    y: newY,
                    width: newW,
                    height: newH,
                    style: newStyles
                });
                return; // Stop here if resizing
            }

            // If dragging, only do move math
            if (isDraggable) {
                onUpdate({
                    ...item,
                    x: mouseX - (startRect.current.w / 2),
                    y: mouseY - (startRect.current.h / 2)
                });
            }
        }

        const handleMouseUp = () => {
            setIsDraggable(false);
            setResizeDir(null);
            startRect.current = null;
        }

        if (isDraggable || resizeDir) {
            window.addEventListener('mousemove', handleMouseMove)
            window.addEventListener('mouseup', handleMouseUp)
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseup', handleMouseUp)
        }
    }, [isDraggable, resizeDir, canvasRef, isMyLock, item, onUpdate])

    const mouseDownHandler = (e: React.MouseEvent) => {
        if (isEditing || isLocked) return
        e.stopPropagation()
        onSelect();

        if (!isMyLock) {
            onAcquireLock();
        }

        startRect.current = { 
            x: item.x, 
            y: item.y, 
            w: item.width || 100, 
            h: item.height || 30 
        };
        setIsDraggable(true)
    }

    const startResize = (e: React.MouseEvent, dir: string) => {
        e.stopPropagation(); // VERY IMPORTANT: Prevent dragging from starting
        if (isLocked) return;
        if (!isMyLock) onAcquireLock();
        
        startRect.current = { 
            x: item.x, 
            y: item.y, 
            w: item.width || 100, 
            h: item.height || 30 
        };
        setResizeDir(dir);
        setIsDraggable(false); // Ensure dragging is disabled
    }

    const styles: React.CSSProperties = {
        left: item.x,
        top: item.y,
        width: item.width || 'auto',
        height: item.height || 'auto',
        cursor: isLocked ? 'not-allowed' : (isDraggable ? 'grabbing' : 'grab'),
        transition: (!isDraggable && !resizeDir) ? 'left 0.2s cubic-bezier(0.1, 0.7, 0.1, 1), top 0.2s cubic-bezier(0.1, 0.7, 0.1, 1), width 0.2s, height 0.2s' : 'none',
        border: isSelected ? '2px solid #8B3DFF' : (isLocked ? '1px dashed #f44336' : 'none'),
        opacity: isLocked ? 0.8 : 1,
        pointerEvents: isLocked ? 'none' : 'auto',
        zIndex: isSelected ? 10 : 1,
        position: 'absolute',
        boxSizing: 'border-box'
    }

    return (
        <div
            style={styles}
            ref={draggableComponentRef}
            className={`draggable-component ${isSelected ? 'selected' : ''}`}
            onMouseDown={mouseDownHandler} // Changed from onMouseDownCapture
            onDoubleClick={(e) => { e.stopPropagation(); setIsEditing(true); setIsDraggable(false); }}
        >
            {isEditing && item.type === 'text' ? (
                <textarea
                    ref={textareaRef}
                    className='draggable-textarea'
                    style={{ fontSize: `${item.style.fontSize}px`, fontWeight: item.style.fontWeight }}
                    value={item.text}
                    onChange={(e) => onUpdate( { ...item, text: e.target.value }, true)}
                    onBlur={() => setIsEditing(false)}
                />
            ) : item.type === 'image' ? (
                <img src={item.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', pointerEvents: 'none' }} />
            ) : item.type === 'shape' ? (
                <div style={{
                    width: '100%', height: '100%',
                    backgroundColor: item.style.backgroundColor || '#8B3DFF',
                    borderRadius: item.shape === 'circle' ? '50%' : (item.style.borderRadius || '0px'),
                    clipPath: item.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'none'
                }} />
            ) : item.type === 'path' ? (
                <svg width="100%" height="100%" viewBox={`0 0 ${item.width || 100} ${item.height || 100}`} preserveAspectRatio="none" style={{ overflow: 'visible', pointerEvents: 'none' }}>
                    <path
                        d={item.points ? `M ${item.points.map(p => `${p.x},${p.y}`).join(' L ')}` : ''}
                        fill="none"
                        stroke={item.strokeColor || '#8B3DFF'}
                        strokeWidth={item.strokeWidth || 5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            ) : (
                <p className='draggable-text' style={{ fontSize: `${item.style.fontSize}px`, fontWeight: item.style.fontWeight }}>{item.text}</p>
            )}

            {isLocked && lockOwnerName && <div className="lock-badge">Editing by {lockOwnerName}</div>}

            {isSelected && !isEditing && !isLocked && (
                <>
                    <div className='resize-handle nw' onMouseDown={(e) => startResize(e, 'nw')}></div>
                    <div className='resize-handle ne' onMouseDown={(e) => startResize(e, 'ne')}></div>
                    <div className='resize-handle sw' onMouseDown={(e) => startResize(e, 'sw')}></div>
                    <div className='resize-handle se' onMouseDown={(e) => startResize(e, 'se')}></div>
                </>
            )}
        </div>
    );
});

export default DraggableComponent;