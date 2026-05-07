import { useState } from 'react';
import { CanvasItem } from '../../types';
import './SelectionPane.css';

interface SelectionPaneProps {
    items: CanvasItem[];
    selectedId: string | null;
    onSelect: (id: string | null) => void;
    onUpdateItem: (item: CanvasItem, immediate?: boolean) => void;
    onReorderItems: (items: CanvasItem[]) => void;
}

const SelectionPane = ({ items, selectedId, onSelect, onUpdateItem, onReorderItems }: SelectionPaneProps) => {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [tempLabel, setTempLabel] = useState('');
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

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

    const toggleProperty = (item: CanvasItem, prop: 'isVisible' | 'isLocked') => {
        onUpdateItem({ ...item, [prop]: !item[prop] }, true);
    };

    const handleDragStart = (e: React.DragEvent, index: number) => {
        e.dataTransfer.setData('sourceIndex', index.toString());
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        setDragOverIndex(index);
    };

    const handleDrop = (e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        setDragOverIndex(null);
        const sourceIndex = parseInt(e.dataTransfer.getData('sourceIndex'));
        if (sourceIndex === targetIndex) return;

        const newSorted = [...sortedItems];
        const [movedItem] = newSorted.splice(sourceIndex, 1);
        newSorted.splice(targetIndex, 0, movedItem);

        // Re-calculate z-indexes for ALL items to match the new sorted order
        const updatedItems = items.map(original => {
            const indexInNewSorted = newSorted.findIndex(s => s.id === original.id);
            if (indexInNewSorted !== -1) {
                return { ...original, zIndex: newSorted.length - indexInNewSorted };
            }
            return original;
        });

        onReorderItems(updatedItems);
    };

    return (
        <div className="selection-pane">
            <p className="view-title">Layers</p>
            <p className="view-subtitle">Drag to reorder. Double-click to rename.</p>
            <div className="layer-list" onDragLeave={() => setDragOverIndex(null)}>
                {sortedItems.map((item, index) => (
                    <div 
                        key={item.id} 
                        className={`layer-item ${selectedId === item.id ? 'active' : ''} ${dragOverIndex === index ? 'drag-over' : ''}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={(e) => handleDrop(e, index)}
                        onClick={() => onSelect(item.id)}
                        onDoubleClick={() => {
                            setEditingId(item.id);
                            setTempLabel(getItemLabel(item));
                        }}
                    >
                        <div className="layer-info">
                            <span className="layer-drag-handle">⋮⋮</span>
                            <span className="layer-type-icon">
                                {item.type === 'text' ? 'T' : item.type === 'shape' ? '■' : '✎'}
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
                        <div className="layer-controls" onClick={(e) => e.stopPropagation()}>
                            <button 
                                className={`layer-toggle ${item.isVisible === false ? 'off' : ''}`} 
                                title={item.isVisible === false ? "Show" : "Hide"}
                                onClick={() => toggleProperty(item, 'isVisible')}
                            >
                                {item.isVisible === false ? '👁️‍🗨️' : '👁️'}
                            </button>
                            <button 
                                className={`layer-toggle ${item.isLocked ? 'on' : ''}`} 
                                title={item.isLocked ? "Unlock" : "Lock"}
                                onClick={() => toggleProperty(item, 'isLocked')}
                            >
                                {item.isLocked ? '🔒' : '🔓'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SelectionPane;

