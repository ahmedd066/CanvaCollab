import mongoose from 'mongoose';

const canvasSchema = new mongoose.Schema({
    canvasId: { type: String, required: true, unique: true },
    name: { type: String, default: "Untitled Design" },
    items: { type: Array, default: [] },
    driveFileId: { type: String, default: null },
    lastSyncedAt: { type: Date, default: null }
});

export default mongoose.model('Canvas', canvasSchema);
