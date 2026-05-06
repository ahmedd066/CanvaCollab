import express from 'express'
import dotenv from 'dotenv'
import mongoose from 'mongoose';
import cors from 'cors';
import { createServer } from 'http';
import { initSocket } from './socketHandler.js';
import CanvasModel from './models/Canvas.js';
import { syncCanvasToDrive } from './services/googleDrive.js';

/* CONTROLLERS */
import { testGet } from './controllers/test.js';

/* CONFIGURATION */
dotenv.config()
const app = express();
const PORT_NUMBER = process.env.PORT || 3000

try {
    if (!process.env.MONGODB_CONNECTION_STRING) {
        throw new Error("MONGODB_CONNECTION_STRING is missing in .env file");
    }
    mongoose.connect(process.env.MONGODB_CONNECTION_STRING)
        .then(() => console.log("Connected to MongoDB"))
        .catch(err => console.error("MongoDB connection error:", err));
} catch (error) {
    console.warn("⚠️ Database not connected:", error.message);
    console.warn("Real-time collaboration will work in-memory only.");
}

app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ limit: '50mb', extended: true }))
app.use(cors())


/* ROUTES */
app.get('/', testGet)
app.get('/canvases', async (req, res) => {
    try {
        const canvases = await CanvasModel.find({}, 'canvasId name');
        res.json(canvases.map(c => ({ id: c.canvasId, name: c.name || "Untitled Design" })));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/canvases/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await CanvasModel.deleteOne({ canvasId: id });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/canvases/:id/drive-sync', async (req, res) => {
    try {
        const { id } = req.params;
        const { accessToken, canvas, pdfData } = req.body;
        
        if (!canvas) {
            return res.status(400).json({ error: 'Canvas metadata is required.' });
        }

        const currentCanvas = await CanvasModel.findOneAndUpdate(
            { canvasId: id },
            {
                $set: {
                    name: canvas.name || 'Untitled Design',
                    items: canvas.items || []
                },
                $setOnInsert: { canvasId: id }
            },
            { new: true, upsert: true }
        );

        const driveResult = await syncCanvasToDrive({
            accessToken,
            fileName: canvas.name || currentCanvas.name,
            base64Data: pdfData,
            driveFileId: currentCanvas.driveFileId,
            folderId: process.env.GOOGLE_DRIVE_FOLDER_ID
        });


        currentCanvas.driveFileId = driveResult.id;
        currentCanvas.lastSyncedAt = new Date();
        await currentCanvas.save();

        res.json({
            success: true,
            driveFileId: driveResult.id,
            webViewLink: driveResult.webViewLink || null
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});



/* SERVER & SOCKET INITIALIZATION */
const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(PORT_NUMBER, () => {
    console.log(`Server listening on port: ${PORT_NUMBER}`)
})
