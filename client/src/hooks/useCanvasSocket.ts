import { useEffect, useState, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { CanvasItem, LockOwner } from '../types';

const SOCKET_URL = 'http://localhost:5000';

export const useCanvasSocket = (canvasId: string, username: string) => {
    const [canvasItems, setCanvasItems] = useState<CanvasItem[]>([]);
    const [canvasName, setCanvasName] = useState("Untitled Design");
    const [lockOwner, setLockOwner] = useState<LockOwner>(null);
    const [isMyLock, setIsMyLock] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [roomUsers, setRoomUsers] = useState<{ id: string, username: string }[]>([]);
    const socketRef = useRef<Socket | null>(null);
    const lastUpdateRef = useRef<number>(0);

    // History for Undo/Redo
    const [history, setHistory] = useState<CanvasItem[][]>([]);
    const [future, setFuture] = useState<CanvasItem[][]>([]);

    useEffect(() => {
        if (!username) return;

        const socket = io(SOCKET_URL, {
            query: { username },
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 2000
        });
        socketRef.current = socket;

        socket.on('connect', () => {
            setIsConnected(true);
            socket.emit('join-room', { canvasId });
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
            setLockOwner(null);
            setIsMyLock(false);
            setRoomUsers([]);
        });

        socket.on('initial-state', ({ canvasState, canvasName, lockOwner }) => {
            setCanvasItems(canvasState);
            setCanvasName(canvasName || "Untitled Design");
            setLockOwner(lockOwner);
            setIsMyLock(lockOwner?.socketId === socket.id);
            setHistory([]);
            setFuture([]);
        });

        socket.on('room-users', (users) => {
            setRoomUsers(users);
        });

        socket.on('canvas-name-updated', (newName: string) => {
            setCanvasName(newName);
        });

        socket.on('lock-acquired', (owner) => {
            setLockOwner(owner);
            setIsMyLock(owner.socketId === socket.id);
        });

        socket.on('lock-released', () => {
            setLockOwner(null);
            setIsMyLock(false);
        });

        socket.on('item-updated', (updatedItem: CanvasItem) => {
            setCanvasItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
        });

        socket.on('item-added', (newItem: CanvasItem) => {
            setCanvasItems(prev => {
                if (prev.find(i => i.id === newItem.id)) return prev;
                return [...prev, newItem];
            });
        });

        socket.on('item-deleted', (itemId: string) => {
            setCanvasItems(prev => prev.filter(item => item.id !== itemId));
        });

        socket.on('canvas-updated', (newState: CanvasItem[]) => {
            setCanvasItems(newState);
        });

        return () => {
            socket.disconnect();
        };
    }, [canvasId, username]);

    const pushToHistory = useCallback((state: CanvasItem[]) => {
        setHistory(prev => [...prev.slice(-19), state]);
        setFuture([]);
    }, []);

    const acquireLock = useCallback(() => {
        if (!isConnected) return;
        socketRef.current?.emit('acquire-lock', { canvasId });
    }, [canvasId, isConnected]);

    const releaseLock = useCallback(() => {
        socketRef.current?.emit('release-lock', { canvasId });
    }, [canvasId]);

    const addItem = useCallback((item: CanvasItem) => {
        pushToHistory([...canvasItems]);
        const newState = [...canvasItems, item];
        setCanvasItems(newState);
        socketRef.current?.emit('add-item', { canvasId, item });
    }, [canvasId, canvasItems, pushToHistory]);

    const updateItem = useCallback((item: CanvasItem, immediate = false) => {
        const newState = canvasItems.map(i => i.id === item.id ? item : i);
        setCanvasItems(newState);
        if (!isMyLock) return;
        const now = Date.now();
        if (immediate || now - lastUpdateRef.current > 16) {
            if (immediate) pushToHistory([...canvasItems]);
            socketRef.current?.emit('update-item', { canvasId, item });
            lastUpdateRef.current = now;
        }
    }, [canvasId, isMyLock, canvasItems, pushToHistory]);

    const deleteItem = useCallback((itemId: string) => {
        pushToHistory([...canvasItems]);
        const newState = canvasItems.filter(i => i.id !== itemId);
        setCanvasItems(newState);
        socketRef.current?.emit('delete-item', { canvasId, itemId });
    }, [canvasId, canvasItems, pushToHistory]);

    const updateName = useCallback((name: string) => {
        setCanvasName(name);
        socketRef.current?.emit('update-canvas-name', { canvasId, name });
    }, [canvasId]);

    const undo = useCallback(() => {
        if (!isMyLock || history.length === 0) return;
        const prevState = history[history.length - 1];
        setFuture(prev => [...prev, [...canvasItems]]);
        setHistory(prev => prev.slice(0, -1));
        setCanvasItems(prevState);
        socketRef.current?.emit('update-canvas-full', { canvasId, state: prevState });
    }, [canvasId, isMyLock, history, canvasItems]);

    const redo = useCallback(() => {
        if (!isMyLock || future.length === 0) return;
        const nextState = future[future.length - 1];
        setHistory(prev => [...prev, [...canvasItems]]);
        setFuture(prev => prev.slice(0, -1));
        setCanvasItems(nextState);
        socketRef.current?.emit('update-canvas-full', { canvasId, state: nextState });
    }, [canvasId, isMyLock, future, canvasItems]);

    const reorderItems = useCallback((newItems: CanvasItem[]) => {
        pushToHistory([...canvasItems]);
        setCanvasItems(newItems);
        if (!isMyLock) return;
        socketRef.current?.emit('update-canvas-full', { canvasId, state: newItems });
    }, [canvasId, isMyLock, canvasItems, pushToHistory]);

    const replaceItems = useCallback((newItems: CanvasItem[]) => {
        pushToHistory([...canvasItems]);
        setCanvasItems(newItems);
        socketRef.current?.emit('update-canvas-full', { canvasId, state: newItems });
    }, [canvasId, canvasItems, pushToHistory]);

    return {
        canvasItems,
        canvasName,
        lockOwner,
        isMyLock,
        isConnected,
        roomUsers,
        acquireLock,
        releaseLock,
        addItem,
        updateItem,
        deleteItem,
        updateName,
        undo,
        redo,
        reorderItems,
        replaceItems,
        canUndo: history.length > 0 && isMyLock,
        canRedo: future.length > 0 && isMyLock
    };
};
