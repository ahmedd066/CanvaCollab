import { useState, useRef, Dispatch, SetStateAction } from 'react';
import './Sidebar.css'
import SidebarItem from './SidebarItem/SidebarItem';
import TextView from '../../Views/TextView/TextView';
import SelectionPane from '../SelectionPane/SelectionPane';
import { CanvasItem } from '../../types';
import { CustomizationUpdate } from '../../types';

type SidebarProps = {
    onAddItem: (item: Partial<CanvasItem>) => void;
    onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onAddTemplate: (type: string) => void;
    drawingMode: string | null;
    setDrawingMode: Dispatch<SetStateAction<string | null>>;
    projects: { id: string, name: string }[];
    currentCanvasId: string;
    onSelectProject: (id: string) => void;
    onDeleteProject: (id: string) => void;
    disabled?: boolean;
    selectedItem: CanvasItem | null;
    onUpdateItem: (item: CanvasItem, immediate?: boolean) => void;
    items: CanvasItem[];
    onSelect: (id: string | null) => void;
    onReorderItems: (items: CanvasItem[]) => void;
}

function Sidebar({ 
    onAddItem, 
    onUpload, 
    onAddTemplate, 
    drawingMode, 
    setDrawingMode, 
    projects,
    currentCanvasId,
    onSelectProject,
    onDeleteProject,
    disabled,
    selectedItem,
    onUpdateItem,
    items,
    onSelect,
    onReorderItems
}: SidebarProps) {
    const [isSideBarOpen, setIsSideBarOpen] = useState<boolean>(false)
    const [sideBarView, setSideBarView] = useState<string>("None")
    const fileInputRef = useRef<HTMLInputElement>(null)

    const clickHandler = (sideBarViewChoice: string) => {
        if (sideBarView === sideBarViewChoice && isSideBarOpen) {
            setIsSideBarOpen(false)
        } else {
            setIsSideBarOpen(true)
            setSideBarView(sideBarViewChoice)
        }
        
        if (sideBarViewChoice !== "Draw") {
            setDrawingMode(null);
        }
    }

    const renderView = () => {
        const updateSelectedItem = (changes: CustomizationUpdate) => {
            if (!selectedItem) return;

            onUpdateItem({
                ...selectedItem,
                style: {
                    ...selectedItem.style,
                    fontSize: changes.fontSize ?? selectedItem.style.fontSize,
                    fontWeight: changes.fontWeight ?? selectedItem.style.fontWeight,
                    fontFamily: changes.fontFamily ?? selectedItem.style.fontFamily,
                    color: changes.color ?? selectedItem.style.color,
                    backgroundColor: changes.backgroundColor ?? selectedItem.style.backgroundColor,
                    borderRadius: changes.borderRadius ?? selectedItem.style.borderRadius,
                },
                strokeColor: changes.strokeColor ?? selectedItem.strokeColor,
                strokeWidth: changes.strokeWidth ?? selectedItem.strokeWidth,
            }, true);
        };


        switch (sideBarView) {
            case "Text":
                return <TextView addTextItem={(text, fs, fw) => onAddItem({ type: 'text', text, style: { fontSize: fs, fontWeight: fw } })} />
            case "Design":
                return (
                    <div className='placeholder-view'>
                        <p className='view-title'>Design</p>
                        <p className='view-subtitle'>Choose a layout</p>
                        <div className='template-grid'>
                            {['Blank', 'Presentation', 'Logo', 'Poster', 'Business Card', 'Social Media', 'Resume'].map(t => (
                                <div key={t} className='template-item' onClick={() => onAddTemplate(t)}>{t}</div>
                            ))}
                        </div>
                    </div>
                )
            case "Customize":
                return (
                    <div className='placeholder-view'>
                        <p className='view-title'>Customize</p>
                        <p className='view-subtitle'>Select an item to edit its look.</p>
                        {!selectedItem ? (
                            <div className='customization-empty'>Choose a text box, shape, or drawing to customize.</div>
                        ) : (
                            <div className='customization-form'>
                                {selectedItem.type === 'text' && (
                                    <>
                                        <label className='control-row'>
                                            <span>Font size</span>
                                            <input type='range' min='8' max='96' value={selectedItem.style.fontSize || 16} onChange={(event) => updateSelectedItem({ fontSize: Number(event.target.value) })} />
                                        </label>
                                        <label className='control-row'>
                                            <span>Font family</span>
                                            <select value={selectedItem.style.fontFamily || "'Montserrat', sans-serif"} onChange={(event) => updateSelectedItem({ fontFamily: event.target.value })}>
                                                <option value="'Montserrat', sans-serif">Montserrat</option>
                                                <option value="'Playfair Display', serif">Playfair Display</option>
                                                <option value="'Inter', sans-serif">Inter</option>
                                                <option value="'Dancing Script', cursive">Dancing Script</option>
                                                <option value="'Bebas Neue', cursive">Bebas Neue</option>
                                                <option value="'Roboto', sans-serif">Roboto</option>
                                                <option value="'Georgia', serif">Georgia</option>
                                            </select>
                                        </label>
                                        <label className='control-row'>
                                            <span>Font weight</span>
                                            <select value={selectedItem.style.fontWeight || 400} onChange={(event) => updateSelectedItem({ fontWeight: Number(event.target.value) })}>
                                                <option value={400}>Regular</option>
                                                <option value={600}>Semibold</option>
                                                <option value={700}>Bold</option>
                                                <option value={900}>Black</option>
                                            </select>
                                        </label>

                                        <label className='control-row'>
                                            <span>Text color</span>
                                            <input type='color' value={selectedItem.style.color || '#1a1a1a'} onChange={(event) => updateSelectedItem({ color: event.target.value })} />
                                        </label>
                                        <label className='control-row'>
                                            <span>Background</span>
                                            <input type='color' value={selectedItem.style.backgroundColor || '#ffffff'} onChange={(event) => updateSelectedItem({ backgroundColor: event.target.value })} />
                                        </label>
                                    </>
                                )}

                                {selectedItem.type === 'shape' && (
                                    <>
                                        <label className='control-row'>
                                            <span>Fill</span>
                                            <input type='color' value={selectedItem.style.backgroundColor || '#8B3DFF'} onChange={(event) => updateSelectedItem({ backgroundColor: event.target.value })} />
                                        </label>
                                        <label className='control-row'>
                                            <span>Radius</span>
                                            <input type='range' min='0' max='48' value={Number(selectedItem.style.borderRadius?.replace('px', '') || 0)} onChange={(event) => updateSelectedItem({ borderRadius: `${event.target.value}px` })} />
                                        </label>
                                    </>
                                )}

                                {selectedItem.type === 'path' && (
                                    <>
                                        <label className='control-row'>
                                            <span>Stroke</span>
                                            <input type='color' value={selectedItem.strokeColor || '#8B3DFF'} onChange={(event) => updateSelectedItem({ strokeColor: event.target.value })} />
                                        </label>
                                        <label className='control-row'>
                                            <span>Thickness</span>
                                            <input type='range' min='1' max='24' value={selectedItem.strokeWidth || 5} onChange={(event) => updateSelectedItem({ strokeWidth: Number(event.target.value) })} />
                                        </label>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                )
            case "Elements":
                return (
                    <div className='placeholder-view'>
                        <p className='view-title'>Shapes</p>
                        <div className='template-grid'>
                            <div className='template-item' onClick={() => onAddItem({ type: 'shape', shape: 'rect' })}>▭ Rectangle</div>
                            <div className='template-item' onClick={() => onAddItem({ type: 'shape', shape: 'circle' })}>◯ Circle</div>
                            <div className='template-item' onClick={() => onAddItem({ type: 'shape', shape: 'triangle' })}>△ Triangle</div>
                        </div>
                    </div>
                )
            case "Uploads":
                return (
                    <div className='placeholder-view'>
                        <p className='view-title'>Uploads</p>
                        <input type="file" ref={fileInputRef} hidden onChange={onUpload} accept="image/*" />
                        <div className='upload-area' onClick={() => fileInputRef.current?.click()}>
                            <span>📁</span>
                            <p>Click to browse images</p>
                        </div>
                    </div>
                )
            case "Draw":
                return (
                    <div className='placeholder-view'>
                        <p className='view-title'>Draw</p>
                        <p className='view-subtitle'>Select a tool and draw on canvas</p>
                        <div className='template-grid'>
                            <div className={`template-item ${drawingMode === 'pen' ? 'active' : ''}`} onClick={() => setDrawingMode('pen')}>✏️ Pen</div>
                            <div className={`template-item ${drawingMode === 'marker' ? 'active' : ''}`} onClick={() => setDrawingMode('marker')}>🖊️ Marker</div>
                            <div className={`template-item ${drawingMode === 'pencil' ? 'active' : ''}`} onClick={() => setDrawingMode('pencil')}>🖌️ Pencil</div>
                            <div className='template-item' onClick={() => setDrawingMode(null)}>⏹️ Select Mode</div>
                        </div>
                    </div>
                )
            case "Projects":
                return (
                    <div className='placeholder-view'>
                        <p className='view-title'>Projects</p>
                        <button 
                            className='create-new-btn' 
                            onClick={() => onSelectProject(`Project_${Date.now()}`)}
                        >
                            + Create New Project
                        </button>
                        <div className='project-list-container'>
                            {projects.map(p => (
                                <div 
                                    key={p.id} 
                                    className={`project-item ${p.id === currentCanvasId ? 'active' : ''}`}
                                    onClick={() => onSelectProject(p.id)}
                                >
                                    <div className="project-content">
                                        <span className="project-name">{p.name}</span>
                                        <span className="project-id">{p.id}</span>
                                    </div>
                                    <button 
                                        className="delete-project-btn" 
                                        onClick={(e) => { e.stopPropagation(); onDeleteProject(p.id); }}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            case "Layers":
                return <SelectionPane items={items} selectedId={selectedItem?.id || null} onSelect={onSelect} onUpdateItem={onUpdateItem} onReorderItems={onReorderItems} />
            default:
                return null
        }
    }

    return ( 
        <aside className='side-bar' style={{ 
            opacity: disabled ? 0.6 : 1, 
            pointerEvents: disabled ? 'none' : 'auto',
            transition: 'opacity 0.3s'
        }}>
            <style>{`
                 .template-item.active, .project-item.active {
                    background: #8B3DFF;
                    color: white;
                    border: 1px solid #722ed1;
                }
                .create-new-btn {
                    width: 100%;
                    padding: 10px;
                    background: #8B3DFF;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    margin-bottom: 20px;
                    cursor: pointer;
                    font-weight: bold;
                }
                .project-list-container {
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    max-height: 400px;
                    overflow-y: auto;
                }
                .project-item {
                    padding: 12px;
                    background: #f5f5f5;
                    border-radius: 4px;
                    cursor: pointer;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    transition: background 0.2s;
                }
                .project-content {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .project-item:hover { background: #eee; }
                .project-item.active:hover { background: #722ed1; }
                .project-name { font-weight: 600; font-size: 13px; }
                .project-id { font-size: 10px; opacity: 0.6; }
                .delete-project-btn {
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    font-size: 14px;
                    opacity: 0.6;
                    padding: 4px;
                    border-radius: 4px;
                }
                .delete-project-btn:hover {
                    background: rgba(255, 0, 0, 0.1);
                    opacity: 1;
                }
            `}</style>
            <div className='tab-container'>
                <div className='tab-list'>
                    <SidebarItem clickHandler={() => clickHandler("Design")}>
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M25.333 4H6.667A2.667 2.667 0 0 0 4 6.667v18.666A2.667 2.667 0 0 0 6.667 28h18.666A2.667 2.667 0 0 0 28 25.333V6.667A2.667 2.667 0 0 0 25.333 4ZM6 6.667C6 6.298 6.298 6 6.667 6h10.666v20H6.667A.667.667 0 0 1 6 25.333V6.667Zm13.333 6.666V6h6c.369 0 .667.298.667.667v6.666h-6.667Zm0 2V26h6a.667.667 0 0 0 .667-.667v-10h-6.667Z" fill="currentColor"></path></svg>
                        Design
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Elements")}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" d="m6.5 4.25.75-.75a2.121 2.121 0 0 1 3 3L6.5 10.25 2.75 6.5a2.121 2.121 0 0 1 3-3l.75.75zm7 6 4-7.5 4 7.5h-8zm-10.75 3.5h7.5v7.5h-7.5v-7.5zm14.75-.25a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"></path></svg>
                        Elements
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Text")}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" fillRule="evenodd" d="M18 5.5h-5.25V18c0 .28.22.5.5.5h2a.75.75 0 1 1 0 1.5h-6.5a.75.75 0 1 1 0-1.5h2a.5.5 0 0 0 .5-.5V5.5H6a.5.5 0 0 0-.5.5v1.25a.75.75 0 0 1-1.5 0V5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5v1.75a.75.75 0 1 1-1.5 0V6a.5.5 0 0 0-.5-.5z"></path></svg>
                        Text
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Uploads")}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M12.75 13.81v7.44a.75.75 0 1 1-1.5 0v-7.4L9.49 15.6a.75.75 0 1 1-1.06-1.06l2.35-2.36c.68-.68 1.8-.68 2.48 0l2.35 2.36a.75.75 0 1 1-1.06 1.06l-1.8-1.8zM9 18v1.5H6.75v-.01A5.63 5.63 0 0 1 5.01 8.66a6 6 0 0 1 11.94-.4 5.63 5.63 0 0 1 .3 11.23v.01H15V18h1.88a4.12 4.12 0 1 0-1.5-7.97A4.51 4.51 0 0 0 11 4.5a4.5 4.5 0 0 0-4.43 5.29 4.13 4.13 0 0 0 .68 8.2V18H9z"></path></svg>
                        Uploads
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Draw")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.625 13.5H8.25a.75.75 0 0 0 0-1.5H5.625a2.625 2.625 0 1 0 0 5.25h10.5a1.125 1.125 0 0 1 0 2.25H11.25a.75.75 0 1 0 0 1.5h4.875a2.625 2.625 0 1 0 0-5.25h-10.5a1.125 1.125 0 0 1 0-2.25Z" fill="currentColor"></path><path d="M17.25 3a.75.75 0 0 0-.529.221l-4.683 4.68a5.226 5.226 0 0 0-1.538 3.724v1.125a.75.75 0 0 0 .75.75h1.125a5.22 5.22 0 0 0 3.713-1.537l4.69-4.684A.75.75 0 0 0 21 6.75 3.75 3.75 0 0 0 17.25 3Zm-2.212 7.901A3.724 3.724 0 0 1 12.375 12H12v-.375A3.722 3.722 0 0 1 13.1 8.974l4.444-4.455A2.25 2.25 0 0 1 19.5 6.457l-4.462 4.444Z" fill="currentColor"></path></svg>
                        Draw
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Projects")}>
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" clipRule="evenodd" d="M14.078 5.333H5.334A2.667 2.667 0 0 0 2.667 8v2.667c0 .203.023.402.066.592a2.315 2.315 0 0 0-.066.55v12.382c0 1.367 1.194 2.476 2.667 2.476h21.333c1.473 0 2.667-1.109 2.667-2.477V11.81c0-1.368-1.194-2.477-2.667-2.477h-9.333l-.726-2.176a2.667 2.667 0 0 0-2.53-1.824Zm-8.744 4h9.892L14.71 7.79a.667.667 0 0 0-.633-.456H5.334A.667.667 0 0 0 4.667 8v1.411c.213-.05.436-.078.667-.078Zm-.667 2.477c0-.229.267-.477.667-.477h21.333c.4 0 .667.248.667.477v12.38c0 .229-.267.477-.667.477H5.334c-.4 0-.667-.248-.667-.477V11.81Z" fill="currentColor"></path></svg>
                        Projects
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Layers")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 21.75l-9-5.25 9-5.25 9 5.25-9 5.25zM12 15l-9-5.25L12 4.5l9 5.25L12 15z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Layers
                    </SidebarItem>
                    <SidebarItem clickHandler={() => clickHandler("Customize")}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.25a9.75 9.75 0 1 0 9.75 9.75A9.76 9.76 0 0 0 12 2.25Zm0 17.5a7.75 7.75 0 1 1 7.75-7.75 7.76 7.76 0 0 1-7.75 7.75Z" fill="currentColor"/><path d="M12 7.25a4.75 4.75 0 1 0 4.75 4.75A4.76 4.76 0 0 0 12 7.25Zm0 7.5a2.75 2.75 0 1 1 2.75-2.75A2.75 2.75 0 0 1 12 14.75Z" fill="currentColor"/></svg>
                        Customize
                    </SidebarItem>
                </div>
            </div>
            {isSideBarOpen && 
                <div className='flex-horz'>
                    <div className='test'>
                        {renderView()}
                    </div>    
                    <button onClick={() => setIsSideBarOpen(false)} className='test-button'>
                        <svg width="13" height="96" fill='#252627'>
                            <path d="M 0,0 L 13,15 L 13,81 L 0,96 Z"/>
                        </svg>
                    </button>
                </div>
            }
        </aside>
     );
}

export default Sidebar;