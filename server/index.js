import express from 'express'
import dotenv from 'dotenv'
import mongoose from 'mongoose';
import cors from 'cors';
import { createServer } from 'http';
import { initSocket } from './socketHandler.js';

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

app.use(express.json())
app.use(cors())

/* ROUTES */
app.get('/', testGet)
app.get('/canvases', async (req, res) => {
    try {
        const canvases = await mongoose.model('Canvas').find({}, 'canvasId name');
        res.json(canvases.map(c => ({ id: c.canvasId, name: c.name || "Untitled Design" })));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/canvases/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await mongoose.model('Canvas').deleteOne({ canvasId: id });
        res.json({ success: true });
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