import CanvasModel from '../models/Canvas.js';

class CanvasManager {
    constructor() {
        this.canvases = new Map(); // room -> items[]
    }

    async getCanvas(canvasId) {
        try {
            if (!this.canvases.has(canvasId)) {
                let canvas = await CanvasModel.findOne({ canvasId });
                if (!canvas) {
                    canvas = await CanvasModel.create({ 
                        canvasId, 
                        items: [
                            { id: '1', type: 'text', text: 'Edit Me!', x: 100, y: 100, style: { fontSize: 40, fontWeight: 400 } }
                        ] 
                    });
                }
                this.canvases.set(canvasId, canvas.items);
            }
            return this.canvases.get(canvasId);
        } catch (error) {
            console.error(`Error fetching canvas ${canvasId}:`, error);
            // Fallback to empty state if DB fails
            return this.canvases.get(canvasId) || [];
        }
    }

    async updateItem(canvasId, updatedItem) {
        try {
            const items = this.canvases.get(canvasId) || [];
            const index = items.findIndex(i => i.id === updatedItem.id);
            if (index !== -1) {
                items[index] = updatedItem;
                this.canvases.set(canvasId, items);
                await CanvasModel.updateOne({ canvasId }, { items });
            }
        } catch (error) {
            console.error(`Error updating item in ${canvasId}:`, error);
        }
    }

    async addItem(canvasId, newItem) {
        try {
            const items = this.canvases.get(canvasId) || [];
            // Prevent duplicates
            if (!items.find(i => i.id === newItem.id)) {
                items.push(newItem);
                this.canvases.set(canvasId, items);
                await CanvasModel.updateOne({ canvasId }, { items });
            }
        } catch (error) {
            console.error(`Error adding item to ${canvasId}:`, error);
        }
    }

    async deleteItem(canvasId, itemId) {
        try {
            let items = this.canvases.get(canvasId) || [];
            items = items.filter(i => i.id !== itemId);
            this.canvases.set(canvasId, items);
            await CanvasModel.updateOne({ canvasId }, { items });
        } catch (error) {
            console.error(`Error deleting item from ${canvasId}:`, error);
        }
    }
    async setFullState(canvasId, items) {
        try {
            this.canvases.set(canvasId, items);
            await CanvasModel.updateOne({ canvasId }, { items });
        } catch (error) {
            console.error(`Error setting full state for ${canvasId}:`, error);
        }
    }

    async updateCanvasName(canvasId, name) {
        try {
            await CanvasModel.updateOne({ canvasId }, { name });
        } catch (error) {
            console.error(`Error updating name for ${canvasId}:`, error);
        }
    }
}



export default new CanvasManager();
