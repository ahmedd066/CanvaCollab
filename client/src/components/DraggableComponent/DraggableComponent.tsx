import { ReactNode, useEffect, useState, useRef } from 'react';
import './DraggableComponent.css'

function DraggableComponent({ children, canvasRef } : { children: ReactNode, canvasRef: React.RefObject<HTMLDivElement> }) {
    const [mouseX, setMouseX] = useState<number>(100);
    const [mouseY, setMouseY] = useState<number>(100);
    const [isDraggable, setIsDraggable] = useState<boolean>(false)
    const [isSelected, setIsSelected] = useState<boolean>(false)
    const [isEditing, setIsEditing] = useState<boolean>(false)
    const [text, setText] = useState<string>('')
    const draggableComponentRef = useRef<HTMLDivElement | null>(null)
    const textareaRef = useRef<HTMLTextAreaElement | null>(null)

    // Extract initial text from children (only works for simple <p> children)
    useEffect(() => {
        if (draggableComponentRef.current) {
            const el = draggableComponentRef.current.querySelector('p')
            if (el) setText(el.innerText)
        }
    }, [])

    // Focus textarea when editing starts
    useEffect(() => {
        if (isEditing && textareaRef.current) {
            textareaRef.current.focus()
            textareaRef.current.select()
        }
    }, [isEditing])

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!canvasRef.current) return
            const rect = canvasRef.current.getBoundingClientRect()
            if (isDraggable) {
                e.preventDefault();
                setMouseX(e.clientX - rect.x - 50)
                setMouseY(e.clientY - rect.y - 50)
            }
        }

        const handleMouseUp = () => setIsDraggable(false)

        const handleWindowClick = (e: MouseEvent) => {
            if (draggableComponentRef.current && !draggableComponentRef.current.contains(e.target as Node)) {
                setIsSelected(false)
                setIsEditing(false)
            }
        }

        window.addEventListener('mousemove', handleMouseMove)
        window.addEventListener('mouseup', handleMouseUp)
        window.addEventListener('click', handleWindowClick)

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('mouseup', handleMouseUp)
            window.removeEventListener('click', handleWindowClick)
        }
    }, [isDraggable, canvasRef])

    const mouseDownHandler = (e: React.MouseEvent) => {
        if (isEditing) return
        e.stopPropagation()
        setIsDraggable(true)
        setIsSelected(true)
    }

    const doubleClickHandler = (e: React.MouseEvent) => {
        e.stopPropagation()
        setIsDraggable(false)
        setIsEditing(true)
    }

    const styles: React.CSSProperties = {
        left: mouseX,
        top: mouseY,
    }

    return (
        <div
            style={styles}
            data-state={isDraggable}
            data-selected={isSelected}
            ref={draggableComponentRef}
            className='draggable-component'
            onMouseDownCapture={mouseDownHandler}
            onMouseUp={() => setIsDraggable(false)}
            onDoubleClick={doubleClickHandler}
        >
            {isEditing ? (
                <textarea
                    ref={textareaRef}
                    className='draggable-textarea'
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onBlur={() => setIsEditing(false)}
                    onKeyDown={(e) => { if (e.key === 'Escape') setIsEditing(false) }}
                />
            ) : (
                <p className='draggable-text'>{text || (children as any)}</p>
            )}
            {isSelected && !isEditing && <div className='post-tl post'></div>}
            {isSelected && !isEditing && <div className='post-tr post'></div>}
            {isSelected && !isEditing && <div className='post-bl post'></div>}
            {isSelected && !isEditing && <div className='post-br post'></div>}
        </div>
    );
}

export default DraggableComponent;