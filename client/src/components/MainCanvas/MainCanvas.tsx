import './MainCanvas.css'
import DraggableComponent from '../DraggableComponent/DraggableComponent';
import { useRef } from 'react';

export type CanvasItem = {
    id: number;
    text: string;
    fontSize: number;
    fontWeight: number;
}

type MainCanvasProps = {
    items: CanvasItem[];
}

function MainCanvas({ items }: MainCanvasProps) {
    const mainCanvasRef = useRef<HTMLDivElement | null>(null)

    return ( 
        <div className="main-canvas" ref={mainCanvasRef}>
            {items.map(item => (
                <DraggableComponent key={item.id} canvasRef={mainCanvasRef}>
                    <p style={{ fontSize: `${item.fontSize}px`, fontWeight: item.fontWeight }}>
                        {item.text}
                    </p>
                </DraggableComponent>
            ))}
        </div>
     );
}

export default MainCanvas;