import './Header.css'
import HomeButton from './HomeButton/HomeButton';
import NavItem from './NavItem/NavItem';
import { useState, useEffect } from 'react';

type HeaderProps = {
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    canvasName?: string;
    onNameChange?: (name: string) => void;
    onNewProject?: () => void;
    roomUsers?: { id: string, username: string }[];
    userLabel?: string;
    onSignOut?: () => void;
    onSaveToDrive?: () => void;
    isSavingToDrive?: boolean;
    driveStatus?: string;
}

function Header({ 
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    canvasName,
    onNameChange,
    onNewProject,
    roomUsers = [],
    userLabel,
    onSignOut,
    onSaveToDrive,
    isSavingToDrive,
    driveStatus
}: HeaderProps) {
    const [titleInput, setTitleInput] = useState<string>(canvasName || "Untitled Design")

    useEffect(() => {
        if (canvasName) setTitleInput(canvasName);
    }, [canvasName]);

    useEffect(() => {
        document.title = `${titleInput} - Canva Clone`;
    }, [titleInput]);

    const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (onNameChange && titleInput) {
            onNameChange(titleInput);
        }
    }

    const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitleInput(e.target.value)
    }

    const [isShareOpen, setIsShareOpen] = useState(false);

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        alert("Link copied!");
        setIsShareOpen(false);
    }

    const handleDownload = async (format: 'png' | 'pdf') => {
        const canvasElement = document.querySelector('.main-canvas') as HTMLElement;
        if (!canvasElement) return;
        
        setIsShareOpen(false);
        alert(`Generating ${format.toUpperCase()}... Please wait.`);
        
        // In a real app, we'd use html2canvas/jspdf here. 
        // For now, I'll trigger a print for PDF and show a placeholder for PNG.
        if (format === 'pdf') {
            window.print();
        } else {
            alert("PNG Export: In a production environment, this would use html2canvas to capture the design area.");
        }
    }

    const colors = ['#8B3DFF', '#FF4B2B', '#00C853', '#2979FF', '#FFD600'];

    return ( <header className='main-header'>
        <nav className="main-nav flex-horizontal">
            <div className='nav-block-left nav-block'>
                <HomeButton />
                <NavItem clickHandler={onNewProject}>
                    <span className='span-block' style={{ color: '#8B3DFF', fontWeight: 'bold' }}>+ New</span>
                </NavItem>
                <div className='vertical-bar'></div>
                <NavItem 
                    clickHandler={canUndo ? onUndo : undefined} 
                    style={{ opacity: canUndo ? 1 : 0.3, cursor: canUndo ? 'pointer' : 'not-allowed' }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                        <path fill="currentColor" d="m6.05 7.25 2.22-2.22A.75.75 0 0 0 7.2 3.97L4.43 6.75c-.69.68-.69 1.8 0 2.48l2.83 2.83A.75.75 0 0 0 8.32 11L6.07 8.75H16a4.25 4.25 0 1 1 0 8.5h-4a.75.75 0 1 0 0 1.5h4a5.75 5.75 0 0 0 0-11.5H6.05z"></path>
                    </svg>
                </NavItem>
                <NavItem 
                    clickHandler={canRedo ? onRedo : undefined}
                    style={{ opacity: canRedo ? 1 : 0.3, cursor: canRedo ? 'pointer' : 'not-allowed' }}
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path fill="currentColor" d="m18.054 7.252-2.296-2.296a.75.75 0 0 1 1.06-1.06l2.83 2.828a1.75 1.75 0 0 1 0 2.475l-2.832 2.831a.75.75 0 0 1-1.06-1.06l2.219-2.22H8a4.25 4.25 0 0 0 0 8.5h4a.75.75 0 0 1 0 1.5H8a5.75 5.75 0 0 1 0-11.5h10c.018 0 .036 0 .054.002Z"></path>
                    </svg>
                </NavItem>
            </div>

            <div className='nav-block-right nav-block'>
                <form action="" onSubmit={submitHandler}>
                    <input 
                        type="text" 
                        className='document-title-input' 
                        spellCheck='false' 
                        value={titleInput}
                        placeholder='Untitled Design' 
                        onChange={onChangeHandler}
                        onBlur={() => onNameChange?.(titleInput)}
                    />
                </form>

                <div className="user-avatars">
                    {roomUsers.filter(u => u.username !== userLabel).map((user, i) => (
                        <div 
                            key={user.id} 
                            className="avatar-circle" 
                            style={{ backgroundColor: colors[i % colors.length] }}
                            title={user.username}
                        >
                            {user.username.charAt(0).toUpperCase()}
                        </div>
                    ))}
                </div>

                    {userLabel && <span className="session-chip">{userLabel}</span>}

                <div className="share-container">
                    <button className="share-trigger-btn" onClick={() => setIsShareOpen(!isShareOpen)}>
                        Share
                    </button>
                    {isShareOpen && (
                        <div className="share-dropdown">
                                {onSaveToDrive && (
                                    <button onClick={onSaveToDrive} className="share-item" disabled={isSavingToDrive}>
                                        <span>☁️</span> {isSavingToDrive ? 'Saving to Drive...' : 'Save to Google Drive'}
                                    </button>
                                )}
                            <button onClick={handleCopyLink} className="share-item">
                                <span>🔗</span> Copy Link
                            </button>
                            <div className="divider"></div>
                            <p className="share-label">Download</p>
                            <button onClick={() => handleDownload('png')} className="share-item">
                                <span>🖼️</span> Download PNG
                            </button>
                            <button onClick={() => handleDownload('pdf')} className="share-item">
                                <span>📄</span> Download PDF
                            </button>
                        </div>
                    )}
                </div>

                {onSignOut && (
                    <button className="session-signout-btn" onClick={onSignOut}>
                        Sign out
                    </button>
                )}
            </div>
        </nav>
        {driveStatus && <div className="drive-status-bar">{driveStatus}</div>}
    </header> );
}

export default Header;