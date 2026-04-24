class LockManager {
    constructor() {
        this.locks = new Map(); // room -> { socketId, username, timeout }
        this.TIMEOUT_MS = 10000;
    }

    acquireLock(canvasId, socketId, username, onTimeout) {
        if (!this.locks.has(canvasId)) {
            const timeout = setTimeout(() => {
                this.releaseLock(canvasId);
                onTimeout();
            }, this.TIMEOUT_MS);

            this.locks.set(canvasId, { socketId, username, timeout });
            return true;
        }
        return false;
    }

    resetTimer(canvasId, onTimeout) {
        const lock = this.locks.get(canvasId);
        if (lock) {
            clearTimeout(lock.timeout);
            lock.timeout = setTimeout(() => {
                this.releaseLock(canvasId);
                onTimeout();
            }, this.TIMEOUT_MS);
        }
    }

    releaseLock(canvasId) {
        const lock = this.locks.get(canvasId);
        if (lock) {
            clearTimeout(lock.timeout);
            this.locks.delete(canvasId);
            return lock;
        }
        return null;
    }

    getLock(canvasId) {
        return this.locks.get(canvasId);
    }

    releaseSocketLock(socketId) {
        for (const [canvasId, lock] of this.locks.entries()) {
            if (lock.socketId === socketId) {
                this.releaseLock(canvasId);
                return canvasId;
            }
        }
        return null;
    }
}

export default new LockManager();
