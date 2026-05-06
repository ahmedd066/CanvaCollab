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
    onDelete: (id: string) => void;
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
    onDelete,
    lockOwnerName
}: DraggableProps) => {
    const [isDraggable, setIsDraggable] = useState<boolean>(false)
    const [resizeDir, setResizeDir] = useState<string | null>(null)
    const [isEditing, setIsEditing] = useState<boolean>(false)
    
    const startState = useRef<{ 
        x: number, y: number, w: number, h: number, 
        fontSize: number,
        mouseX: number, mouseY: number 
    } | null>(null);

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
            if (!canvasRef.current || !isMyLock || !startState.current) return
            const canvasRect = canvasRef.current.getBoundingClientRect()
            const mouseX = e.clientX - canvasRect.x;
            const mouseY = e.clientY - canvasRect.y;

            const base = startState.current;
            const deltaX = mouseX - base.mouseX;
            const deltaY = mouseY - base.mouseY;

            // If resizing, calculate new bounds based on handle direction
            if (resizeDir) {
                let newX = base.x;
                let newY = base.y;
                let newW = base.w;
                let newH = base.h;

                if (resizeDir.includes('e')) {
                    newW = Math.max(20, base.w + deltaX);
                }
                if (resizeDir.includes('w')) {
                    const constrainedDeltaX = Math.min(deltaX, base.w - 20);
                    newX = base.x + constrainedDeltaX;
                    newW = base.w - constrainedDeltaX;
                }
                if (resizeDir.includes('s')) {
                    newH = Math.max(20, base.h + deltaY);
                }
                if (resizeDir.includes('n')) {
                    const constrainedDeltaY = Math.min(deltaY, base.h - 20);
                    newY = base.y + constrainedDeltaY;
                    newH = base.h - constrainedDeltaY;
                }

                // Maintain Aspect Ratio for Images
                if (item.type === 'image' && e.shiftKey) {
                    const ratio = base.w / base.h;
                    if (newW / newH > ratio) {
                        newW = newH * ratio;
                    } else {
                        newH = newW / ratio;
                    }
                }

                // Scale font size only for CORNER handles
                const isCorner = resizeDir.length === 2;
                let newStyles = { ...item.style };
                if (isCorner && item.type === 'text' && base.fontSize) {
                    const scale = newW / base.w;
                    newStyles.fontSize = Math.max(8, Math.round(base.fontSize * scale));
                }

                onUpdate({
                    ...item,
                    x: newX,
                    y: newY,
                    width: newW,
                    height: newH,
                    style: newStyles
                });
                return;
            }

            // If dragging, apply mouse delta to starting position
            if (isDraggable) {
                onUpdate({
                    ...item,
                    x: base.x + deltaX,
                    y: base.y + deltaY
                });
            }
        }

        const handleMouseUp = () => {
            setIsDraggable(false);
            setResizeDir(null);
            startState.current = null;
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

        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (canvasRect && draggableComponentRef.current) {
            const rect = draggableComponentRef.current.getBoundingClientRect();
            startState.current = { 
                x: item.x, 
                y: item.y, 
                w: rect.width, 
                h: rect.height,
                fontSize: item.style.fontSize || 16,
                mouseX: e.clientX - canvasRect.x,
                mouseY: e.clientY - canvasRect.y
            };
            setIsDraggable(true)
        }
    }

    const startResize = (e: React.MouseEvent, dir: string) => {
        e.stopPropagation();
        if (isLocked) return;
        if (!isMyLock) onAcquireLock();
        
        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (canvasRect && draggableComponentRef.current) {
            const rect = draggableComponentRef.current.getBoundingClientRect();
            startState.current = { 
                x: item.x, 
                y: item.y, 
                w: rect.width, 
                h: rect.height,
                fontSize: item.style.fontSize || 16,
                mouseX: e.clientX - canvasRect.x,
                mouseY: e.clientY - canvasRect.y
            };
            setResizeDir(dir);
            setIsDraggable(false);
        }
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
                    style={{
                        fontSize: `${item.style.fontSize}px`,
                        fontWeight: item.style.fontWeight,
                        color: item.style.color || '#1a1a1a',
                        backgroundColor: item.style.backgroundColor || 'transparent',
                        borderRadius: item.style.borderRadius || '0px',
                        padding: item.style.padding || '2px'
                    }}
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
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            ) : (
                <p
                    className='draggable-text'
                    style={{
                        fontSize: `${item.style.fontSize}px`,
                        fontWeight: item.style.fontWeight,
                        color: item.style.color || '#1a1a1a',
                        backgroundColor: item.style.backgroundColor || 'transparent',
                        borderRadius: item.style.borderRadius || '0px',
                        padding: item.style.padding || '2px 6px'
                    }}
                >
                    {item.text}
                </p>
            )}

            {isLocked && lockOwnerName && <div className="lock-badge">Editing by {lockOwnerName}</div>}

            {isSelected && !isEditing && !isLocked && (
                <>
                    <div className='resize-handle nw' onMouseDown={(e) => startResize(e, 'nw')}></div>
                    <div className='resize-handle ne' onMouseDown={(e) => startResize(e, 'ne')}></div>
                    <div className='resize-handle sw' onMouseDown={(e) => startResize(e, 'sw')}></div>
                    <div className='resize-handle se' onMouseDown={(e) => startResize(e, 'se')}></div>
                    
                    {/* Side Handles */}
                    <div className='resize-handle-side n' onMouseDown={(e) => startResize(e, 'n')}></div>
                    <div className='resize-handle-side s' onMouseDown={(e) => startResize(e, 's')}></div>
                    <div className='resize-handle-side e' onMouseDown={(e) => startResize(e, 'e')}></div>
                    <div className='resize-handle-side w' onMouseDown={(e) => startResize(e, 'w')}></div>

                    <button className='delete-btn' onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}>
                        ✕
                    </button>
                </>
            )}
        </div>
    );
});

export default DraggableComponent;