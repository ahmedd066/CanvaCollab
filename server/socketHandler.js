import { Server } from 'socket.io';
import CanvasManager from './managers/CanvasManager.js';
import LockManager from './managers/LockManager.js';
import CanvasModel from './models/Canvas.js'; 

export const initSocket = (server) => {
    const io = new Server(server, {
        cors: { origin: '*', methods: ['GET', 'POST'] },
        pingTimeout: 30000,
        pingInterval: 10000
    });

    const users = new Map(); 

    io.on('connection', (socket) => {
        const username = socket.handshake.query.username || `User_${socket.id.slice(0, 4)}`;
        users.set(socket.id, username);

        const handleTimeout = (canvasId) => {
            io.to(canvasId).emit('lock-released');
        };

        const checkLockAndSync = (canvasId, action) => {
            const lock = LockManager.getLock(canvasId);
            if (lock && lock.socketId !== socket.id) return false;
            
            // If no lock, acquire it automatically for this user
            if (!lock) {
                const username = users.get(socket.id);
                LockManager.acquireLock(canvasId, socket.id, username, () => handleTimeout(canvasId));
                io.to(canvasId).emit('lock-acquired', { socketId: socket.id, username });
            } else {
                LockManager.resetTimer(canvasId, () => handleTimeout(canvasId));
            }
            return true;
        };

        socket.on('join-room', async ({ canvasId }) => {
            try {
                socket.join(canvasId);
                const items = await CanvasManager.getCanvas(canvasId);
                const project = await CanvasModel.findOne({ canvasId }, 'name');
                const lock = LockManager.getLock(canvasId);

                // Track user in room
                socket.canvasId = canvasId;
                
                // Broadcast updated user list
                const clients = io.sockets.adapter.rooms.get(canvasId);
                const roomUsers = [];
                if (clients) {
                    for (const clientId of clients) {
                        roomUsers.push({
                            id: clientId,
                            username: users.get(clientId) || 'Anonymous'
                        });
                    }
                }
                io.to(canvasId).emit('room-users', roomUsers);

                socket.emit('initial-state', {
                    canvasState: items,
                    canvasName: project?.name || "Untitled Design",
                    lockOwner: lock ? { socketId: lock.socketId, username: lock.username } : null
                });
            } catch (err) {
                console.error('join-room error:', err);
            }
        });

        socket.on('update-canvas-name', async ({ canvasId, name }) => {
            try {
                if (checkLockAndSync(canvasId)) {
                    await CanvasManager.updateCanvasName(canvasId, name);
                    socket.to(canvasId).emit('canvas-name-updated', name);
                }
            } catch (err) {
                console.error('update-canvas-name error:', err);
            }
        });

        socket.on('acquire-lock', ({ canvasId }) => {
            try {
                const username = users.get(socket.id);
                const success = LockManager.acquireLock(canvasId, socket.id, username, () => handleTimeout(canvasId));
                if (success) {
                    io.to(canvasId).emit('lock-acquired', { socketId: socket.id, username });
                }
            } catch (err) {
                console.error('acquire-lock error:', err);
            }
        });

        socket.on('release-lock', ({ canvasId }) => {
            try {
                const curLock = LockManager.getLock(canvasId);
                if (curLock?.socketId === socket.id) {
                    LockManager.releaseLock(canvasId);
                    io.to(canvasId).emit('lock-released');
                }
            } catch (err) {
                console.error('release-lock error:', err);
            }
        });

        socket.on('update-item', async ({ canvasId, item }) => {
            try {
                if (checkLockAndSync(canvasId)) {
                    await CanvasManager.updateItem(canvasId, item);
                    socket.to(canvasId).emit('item-updated', item);
                }
            } catch (err) {
                console.error('update-item error:', err);
            }
        });

        socket.on('add-item', async ({ canvasId, item }) => {
            try {
                if (checkLockAndSync(canvasId)) {
                    await CanvasManager.addItem(canvasId, item);
                    socket.to(canvasId).emit('item-added', item);
                }
            } catch (err) {
                console.error('add-item error:', err);
            }
        });

        socket.on('delete-item', async ({ canvasId, itemId }) => {
            try {
                if (checkLockAndSync(canvasId)) {
                    await CanvasManager.deleteItem(canvasId, itemId);
                    socket.to(canvasId).emit('item-deleted', itemId);
                }
            } catch (err) {
                console.error('delete-item error:', err);
            }
        });

        socket.on('update-canvas-full', async ({ canvasId, state }) => {
            try {
                if (checkLockAndSync(canvasId)) {
                    await CanvasManager.setFullState(canvasId, state);
                    socket.to(canvasId).emit('canvas-updated', state);
                }
            } catch (err) {
                console.error('update-canvas-full error:', err);
            }
        });

        socket.on('disconnect', () => {
            try {
                const username = users.get(socket.id);
                const canvasId = socket.canvasId || LockManager.releaseSocketLock(socket.id);
                
                if (canvasId) {
                    io.to(canvasId).emit('lock-released');
                    
                    // Broadcast updated user list after departure
                    const clients = io.sockets.adapter.rooms.get(canvasId);
                    const roomUsers = [];
                    if (clients) {
                        for (const clientId of clients) {
                            roomUsers.push({
                                id: clientId,
                                username: users.get(clientId) || 'Anonymous'
                            });
                        }
                    }
                    io.to(canvasId).emit('room-users', roomUsers);
                }
                users.delete(socket.id);
            } catch (err) {
                console.error('disconnect handler error:', err);
            }
        });
    });

    return io;
};
