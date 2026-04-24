import './Header.css'
import HomeButton from './HomeButton/HomeButton';
import NavItem from './NavItem/NavItem';
import UploadButton from './UploadButton/UploadButton';
import { useState, useEffect } from 'react';

type HeaderProps = {
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
    canvasName?: string;
    onNameChange?: (name: string) => void;
    onNewProject?: () => void;
}

function Header({ onUndo, onRedo, canUndo, canRedo, canvasName, onNameChange, onNewProject }: HeaderProps) {
    const [titleInput, setTitleInput] = useState<string>(canvasName || "Untitled Design")

    useEffect(() => {
        if (canvasName) setTitleInput(canvasName);
    }, [canvasName]);

    const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (onNameChange && titleInput) {
            onNameChange(titleInput);
        }
    }

    const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitleInput(e.target.value)
    }

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        alert("Project Link copied to clipboard!");
    }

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
                <UploadButton onClick={handleShare} />
            </div>
        </nav>
        <style>{`
            .document-title-input {
                font-weight: 600;
                color: #252627;
                background: transparent;
                border: 1px solid transparent;
                padding: 4px 8px;
                border-radius: 4px;
                transition: border 0.2s;
            }
            .document-title-input:hover { border-color: #ddd; }
            .document-title-input:focus { border-color: #8B3DFF; border-bottom-width: 2px; outline: none; background: #fff; }
        `}</style>
    </header> );
}

export default Header;