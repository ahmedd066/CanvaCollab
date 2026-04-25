import Header from "./components/Header/Header"
import Sidebar from "./components/Sidebar/Sidebar"
import DesignHeader from "./components/DesignHeader/DesignHeader"
import MainDesignSpace from "./components/MainDesignSpace/MainDesignSpace"
import MainCanvas from "./components/MainCanvas/MainCanvas"
import { Routes, Route } from "react-router-dom"
import LoginPage from "./Views/Auth/LoginPage.tsx"
import SignupPage from "./Views/Auth/SignupPage.tsx"
import ForgotPasswordPage from "./Views/Auth/ForgotPasswordPage.tsx"
import { useCanvasSocket } from "./hooks/useCanvasSocket"
import { useUser } from "./hooks/useUser"
import { useState, useEffect, useCallback } from "react"
import { CanvasItem } from "./types"
import { TEMPLATES } from "./constants/templates"

interface Project {
  id: string;
  name: string;
}

function Editor() {
  const { username } = useUser();
  const [canvasId, setCanvasId] = useState("default-room");
  const [projects, setProjects] = useState<Project[]>([]);
  
  const { 
    canvasItems, 
    canvasName,
    lockOwner, 
    isMyLock, 
    isConnected,
    acquireLock, 
    addItem, 
    updateItem, 
    deleteItem,
    updateName,
    undo,
    redo,
    reorderItems,
    roomUsers,
    canUndo,
    canRedo
  } = useCanvasSocket(canvasId, username);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawingMode, setDrawingMode] = useState<string | null>(null);

  const handleSelect = useCallback((id: string | null) => {
    setSelectedId(id);
    if (id && isMyLock) {
      const item = canvasItems.find(i => i.id === id);
      if (item) {
        const newItems = [...canvasItems.filter(i => i.id !== id), item];
        reorderItems(newItems);
      }
    }
  }, [canvasItems, reorderItems, isMyLock]);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:5000/canvases');
      if (!res.ok) throw new Error('Network response was not ok');
      const data: Project[] = await res.json();
      setProjects(data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  }, []);

  const handleDeleteProject = useCallback(async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await fetch(`http://localhost:5000/canvases/${id}`, { method: 'DELETE' });
      if (id === canvasId) setCanvasId('default-room');
      fetchProjects();
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  }, [canvasId, fetchProjects]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects, canvasId, canvasName]);

  // Key handlers for delete
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && isMyLock) {
        deleteItem(selectedId);
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, isMyLock, deleteItem]);

  const onAddItem = useCallback((itemProps: Partial<CanvasItem>) => {
    if (!isMyLock && lockOwner) return;
    if (!isMyLock) acquireLock();

    const newItem: CanvasItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'text',
      x: 300,
      y: 300,
      width: 150,
      height: 100,
      style: { fontSize: 16, fontWeight: 400, backgroundColor: '#8B3DFF' },
      ...itemProps
    };
    addItem(newItem);
  }, [isMyLock, lockOwner, acquireLock, addItem]);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onAddItem({
          type: 'image',
          src: event.target?.result as string,
          width: 200,
          height: 200
        });
      };
      reader.readAsDataURL(file);
    }
  }, [onAddItem]);

  const handleAddTemplate = useCallback((type: string) => {
    if (type === 'Blank') {
      canvasItems.forEach(item => deleteItem(item.id));
      return;
    }
    canvasItems.forEach(item => deleteItem(item.id));
    const templateItems = TEMPLATES[type];
    if (templateItems) {
      templateItems.forEach(item => onAddItem(item));
    }
  }, [canvasItems, deleteItem, onAddItem]);

  const handleUpdateItem = useCallback((updatedItem: CanvasItem, immediate?: boolean) => {
    updateItem(updatedItem, immediate);
  }, [updateItem]);

  const handleNewProject = () => {
    setCanvasId(`Project_${Date.now()}`);
  }

  return (
    <div className='app-container'>
      <Header 
        onUndo={undo} 
        onRedo={redo} 
        canUndo={canUndo} 
        canRedo={canRedo} 
        canvasName={canvasName}
        onNameChange={updateName}
        onNewProject={handleNewProject}
        roomUsers={roomUsers}
      />
      {!isConnected && <div className="connection-banner">⚠️ Connection lost. Reconnecting...</div>}

      <div className="content-wrapper">
        <Sidebar 
          onAddItem={onAddItem} 
          onUpload={handleUpload}
          onAddTemplate={handleAddTemplate}
          drawingMode={drawingMode}
          setDrawingMode={setDrawingMode}
          projects={projects}
          currentCanvasId={canvasId}
          onSelectProject={setCanvasId}
          onDeleteProject={handleDeleteProject}
          disabled={!!lockOwner && !isMyLock} 
        />

        <div className="main-design-wrapper">
          <DesignHeader />
          <MainDesignSpace>
            <MainCanvas 
              items={canvasItems} 
              onUpdateItem={handleUpdateItem}
              onAddItem={onAddItem}
              isLocked={!!lockOwner && !isMyLock}
              isMyLock={isMyLock}
              onAcquireLock={acquireLock}
              selectedId={selectedId}
              onSelect={handleSelect}
              onDeleteItem={deleteItem}
              lockOwnerName={lockOwner?.username}
              drawingMode={drawingMode}
            />
          </MainDesignSpace>
        </div>
      </div>

      <style>{`
        .connection-banner { background: #ffc107; color: #000; text-align: center; padding: 8px; font-weight: bold; position: absolute; width: 100%; z-index: 1000; top: 0; }
        .main-design-wrapper { display: flex; flex-direction: column; flex-grow: 1; }
      `}</style>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Editor />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    </Routes>
  )
}

export default App
