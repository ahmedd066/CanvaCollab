import Header from "./components/Header/Header"
import Sidebar from "./components/Sidebar/Sidebar"
import DesignHeader from "./components/DesignHeader/DesignHeader"
import MainDesignSpace from "./components/MainDesignSpace/MainDesignSpace"
import MainCanvas from "./components/MainCanvas/MainCanvas"
import { Navigate, Routes, Route, useParams, useNavigate } from "react-router-dom"
import LoginPage from "./Views/Auth/LoginPage.tsx"
import SignupPage from "./Views/Auth/SignupPage.tsx"
import ForgotPasswordPage from "./Views/Auth/ForgotPasswordPage.tsx"
import { useCanvasSocket } from "./hooks/useCanvasSocket"
import { useUser } from "./hooks/useUser"
import { useState, useEffect, useCallback, useMemo } from "react"
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { CanvasItem } from "./types"
import { TEMPLATES } from "./constants/templates"

interface Project {
  id: string;
  name: string;
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';

type EditorProps = {
  username: string;
  userLabel: string;
  accessToken?: string;
  onSignOut: () => void;
}

function Editor({ username, userLabel, accessToken, onSignOut }: EditorProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [canvasId, setCanvasId] = useState(id || "default-room");
  const [projects, setProjects] = useState<Project[]>([]);
  const [isDriveSaving, setIsDriveSaving] = useState(false);
  const [driveStatus, setDriveStatus] = useState<string>('');
  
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
    replaceItems,
    roomUsers,
    canUndo,
    canRedo
  } = useCanvasSocket(canvasId, username);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawingMode, setDrawingMode] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const selectedItem = useMemo(
    () => canvasItems.find(item => item.id === selectedId) || null,
    [canvasItems, selectedId]
  );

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
      const res = await fetch(`${API_URL}/canvases`);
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
      await fetch(`${API_URL}/canvases/${id}`, { method: 'DELETE' });
      if (id === canvasId) setCanvasId('default-room');
      fetchProjects();
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  }, [canvasId, fetchProjects]);

  const handleSaveToDrive = useCallback(async () => {
    if (!accessToken) {
      setDriveStatus('Google sign in is required before saving to Drive.');
      return;
    }

    const canvasElement = document.querySelector('.main-canvas') as HTMLElement;
    if (!canvasElement) {
      setDriveStatus('Could not find canvas element to capture.');
      return;
    }

    try {
      setIsDriveSaving(true);
      setDriveStatus('Generating PDF and saving to Google Drive...');

      // Capture the canvas as an image
      const canvasCapture = await html2canvas(canvasElement, {
        useCORS: true,
        scale: 2, // Higher quality
        backgroundColor: '#ffffff'
      });

      const imgData = canvasCapture.toDataURL('image/png');
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: canvasCapture.width > canvasCapture.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvasCapture.width, canvasCapture.height]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvasCapture.width, canvasCapture.height);
      const pdfBase64 = pdf.output('datauristring').split(',')[1];

      const response = await fetch(`${API_URL}/canvases/${canvasId}/drive-sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accessToken,
          pdfData: pdfBase64,
          canvas: {
            canvasId,
            name: canvasName,
            items: canvasItems
          }
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Drive sync failed.');
      }

      const payload = await response.json();
      setDriveStatus(payload.webViewLink ? `Saved PDF to Drive: ${payload.webViewLink}` : 'Saved PDF to Google Drive.');
    } catch (error) {
      setDriveStatus(error instanceof Error ? error.message : 'Drive sync failed.');
    } finally {
      setIsDriveSaving(false);
    }
  }, [accessToken, API_URL, canvasId, canvasItems, canvasName]);

  const handleDownloadPNG = useCallback(async () => {
    const canvasElement = document.querySelector('.main-canvas') as HTMLElement;
    if (!canvasElement) {
      alert('Could not find canvas element to capture.');
      return;
    }

    try {
      const canvasCapture = await html2canvas(canvasElement, {
        useCORS: true,
        scale: 2,
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.href = canvasCapture.toDataURL('image/png');
      link.download = `${canvasName || 'design'}.png`;
      link.click();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to download PNG');
    }
  }, [canvasName]);

  const handleDownloadPDF = useCallback(async () => {
    const canvasElement = document.querySelector('.main-canvas') as HTMLElement;
    if (!canvasElement) {
      alert('Could not find canvas element to capture.');
      return;
    }

    try {
      const canvasCapture = await html2canvas(canvasElement, {
        useCORS: true,
        scale: 2,
        backgroundColor: '#ffffff'
      });

      const imgData = canvasCapture.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: canvasCapture.width > canvasCapture.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvasCapture.width, canvasCapture.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvasCapture.width, canvasCapture.height);
      pdf.save(`${canvasName || 'design'}.pdf`);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to download PDF');
    }
  }, [canvasName]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    if (id && id !== canvasId) {
      setCanvasId(id);
    }
  }, [id, canvasId]);

  useEffect(() => {
    setDriveStatus('');
    setSelectedId(null);
  }, [canvasId]);

  // Real-time project name sync in list
  useEffect(() => {
    if (!canvasName || !canvasId) return;
    setProjects(prev => prev.map(p => 
      p.id === canvasId ? { ...p, name: canvasName } : p
    ));
  }, [canvasName, canvasId]);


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
    if (!isMyLock && lockOwner) return;
    if (!isMyLock) acquireLock();

    if (type === 'Blank') {
      replaceItems([]);
      return;
    }

    const templateItems = TEMPLATES[type];
    if (templateItems) {
      const fullItems: CanvasItem[] = templateItems.map(item => ({
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: item.type || 'text',
        x: item.x ?? 300,
        y: item.y ?? 300,
        width: item.width ?? 150,
        height: item.height ?? 100,
        style: { 
          fontSize: 16, 
          fontWeight: 400, 
          backgroundColor: '#8B3DFF',
          ...item.style 
        },
        ...item
      })) as CanvasItem[];

      replaceItems(fullItems);
    }
  }, [isMyLock, lockOwner, acquireLock, replaceItems]);

  const handleUpdateItem = useCallback((updatedItem: CanvasItem, immediate?: boolean) => {
    updateItem(updatedItem, immediate);
  }, [updateItem]);

  const handleNewProject = () => {
    const newId = `Project_${Date.now()}`;
    const newName = 'Untitled Design';
    navigate(`/canvas/${newId}`);
    setProjects(prev => [{ id: newId, name: newName }, ...prev]);
    setSelectedId(null);
    setDriveStatus('');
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
        userLabel={userLabel}
        onSignOut={onSignOut}
        onSaveToDrive={handleSaveToDrive}
        isSavingToDrive={isDriveSaving}
        driveStatus={driveStatus}
        onDownloadPNG={handleDownloadPNG}
        onDownloadPDF={handleDownloadPDF}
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
          onSelectProject={(id) => navigate(`/canvas/${id}`)}
          onDeleteProject={handleDeleteProject}
          disabled={!!lockOwner && !isMyLock} 
          selectedItem={selectedItem}
          onUpdateItem={handleUpdateItem}
          items={canvasItems}
          onSelect={handleSelect}
          onReorderItems={reorderItems}
        />

        <div className="main-design-wrapper">
          <DesignHeader zoom={zoom} setZoom={setZoom} />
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
              zoom={zoom}
            />
          </MainDesignSpace>
        </div>
      </div>

      <style>{`
        .connection-banner { background: #ffc107; color: #000; text-align: center; padding: 8px; font-weight: bold; position: absolute; width: 100%; z-index: 1000; top: 0; }
      `}</style>
    </div>
  )
}

function App() {
  const { user, username, isReady, signOut, accessToken } = useUser();

  if (!isReady) {
    return <div className="app-loading">Loading workspace...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/canvas/default-room" replace /> : <Navigate to="/login" replace />} />
      <Route path="/canvas/:id" element={user ? <Editor username={username} userLabel={user.name} accessToken={accessToken} onSignOut={signOut} /> : <Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    </Routes>
  )
}

export default App
