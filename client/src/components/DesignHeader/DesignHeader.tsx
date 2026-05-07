import './DesignHeader.css'

interface DesignHeaderProps {
    zoom: number;
    setZoom: (zoom: number) => void;
}

function DesignHeader({ zoom, setZoom }: DesignHeaderProps) {
    return ( 
        <header className="main-design-header">
            <div className="zoom-controls">
                <button onClick={() => setZoom(Math.max(0.1, zoom - 0.1))} title="Zoom Out">-</button>
                <span className="zoom-label">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(Math.min(3, zoom + 0.1))} title="Zoom In">+</button>
            </div>
        </header> 
    );
}

export default DesignHeader;