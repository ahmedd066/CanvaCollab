import { useState } from 'react';
import { CanvasItem } from '../../types';
import './SelectionPane.css';

interface SelectionPaneProps {
    items: CanvasItem[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onUpdateItem: (item: CanvasItem, immediate?: boolean) => void;
}

const SelectionPane = ({ items, selectedId, onSelect, onUpdateItem }: SelectionPaneProps) => {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [tempLabel, setTempLabel] = useState('');

    // Sort items by zIndex descending (top layers first)
    const sortedItems = [...items].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0));

    const getItemLabel = (item: CanvasItem) => {
        if (item.label) return item.label;
        if (item.type === 'text') return item.text?.substring(0, 20) || 'Text Box';
        if (item.type === 'shape') return item.shape ? item.shape.charAt(0).toUpperCase() + item.shape.slice(1) : 'Shape';
        if (item.type === 'path') return 'Drawing';
        if (item.type === 'image') return 'Image';
        return 'Untitled Object';
    };

    const handleRename = (item: CanvasItem) => {
        onUpdateItem({ ...item, label: tempLabel }, true);
        setEditingId(null);
    };

    const changeLayer = (item: CanvasItem, action: 'front' | 'back' | 'up' | 'down') => {
        let newZ = item.zIndex || 0;
        if (action === 'front') newZ = 100;
        else if (action === 'back') newZ = 0;
        else if (action === 'up') newZ += 1;
        else if (action === 'down') newZ = Math.max(0, newZ - 1);
        
        onUpdateItem({ ...item, zIndex: newZ }, true);
    };

    return (
        <div className="selection-pane">
            <p className="view-title">Layers</p>
            <p className="view-subtitle">Double-click to rename. Drag to reorder (coming soon).</p>
            <div className="layer-list">
                {sortedItems.map((item) => (
                    <div 
                        key={item.id} 
                        className={`layer-item ${selectedId === item.id ? 'active' : ''}`}
                        onClick={() => onSelect(item.id)}
                        onDoubleClick={() => {
                            setEditingId(item.id);
                            setTempLabel(getItemLabel(item));
                        }}
                    >
                        <div className="layer-info">
                            <span className="layer-type-icon">
                                {item.type === 'text' ? 'T' : item.type === 'shape' ? 'square' : '✎'}
                            </span>
                            {editingId === item.id ? (
                                <input 
                                    className="layer-rename-input"
                                    autoFocus
                                    value={tempLabel}
                                    onChange={(e) => setTempLabel(e.target.value)}
                                    onBlur={() => handleRename(item)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleRename(item)}
                                    onClick={(e) => e.stopPropagation()}
                                />
                            ) : (
                                <span className="layer-label">{getItemLabel(item)}</span>
                            )}
                        </div>
                        <div className="layer-actions" onClick={(e) => e.stopPropagation()}>
                            <button title="To Front" onClick={() => changeLayer(item, 'front')}>⇈</button>
                            <button title="Forward" onClick={() => changeLayer(item, 'up')}>↑</button>
                            <button title="Backward" onClick={() => changeLayer(item, 'down')}>↓</button>
                            <button title="To Back" onClick={() => changeLayer(item, 'back')}>⇊</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SelectionPane;
