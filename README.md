# Canvas Clone - Design Canvas Application

A collaborative, real-time design canvas application similar to Canva. Create and share designs with text, shapes, images, and drawing tools. Features real-time collaboration, socket-based updates, and export functionality.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Features](#features)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js**: Version 14.x or higher
- **npm**: Version 6.x or higher (comes with Node.js)
- **MongoDB**: Version 4.4 or higher (for local database)
- **Git**: For cloning the repository

### Installing Prerequisites

#### Node.js and npm
- Download from https://nodejs.org/
- Install the LTS version (includes npm)
- Verify installation:
  ```bash
  node --version
  npm --version
  ```

#### MongoDB
- Download from https://www.mongodb.com/try/download/community
- Install and start the MongoDB service
- Default connection: `mongodb://localhost:27017`
- Verify connection:
  ```bash
  mongosh
  ```

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Web
```

### 2. Install Dependencies (Node Modules)

Install dependencies for both client and server:

```bash
npm install

# Install client node_modules
cd client
npm install

# Install server node_modules
cd ../server
npm install
```

### 3. Verify Installation

After installation, verify that all packages are correctly installed:

```bash
# From client folder
cd client
npm list

# From server folder
cd ../server
npm list
```

## Environment Variables

Create the necessary environment variable files to configure the application.

### Client Environment Variables

Create a `.env.local` file in the `client` directory:

```bash
# API URL
VITE_API_URL=http://localhost:5000

# Optional: Add other client-side environment variables in the future, agar time allows :)
```

### Server Environment Variables

Create a `.env` file in the `server` directory:

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/canvas-clone

# Google OATH Integration
GOOGLE_CLIENT_ID=your_google_client_id_here

# Optional: Add other server-side configuration
# Agar future mein apny new changes lani ho :)
```

## Running the Project

### Option 1: Run Both Client and Server (Recommended for Development)

#### Terminal 1 - Start the Server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000` and connect to MongoDB.

#### Terminal 2 - Start the Client Development Server

```bash
cd client
npm run dev
```

The client will start on `http://localhost:5173` (or another available port).

Open your browser and navigate to `http://localhost:5173`.

### Option 2: Production Build

#### Build the Client for Production

```bash
cd client
npm run build
```

This creates an optimized production build in the `client/dist` folder.

#### Start the Server

```bash
cd server
npm start
```

Serve the built client files from the server or use a static server.

## Available Scripts

### Running Client

From the `client` directory:

- **`npm run dev`** - Start the development server with hot module reloading
- **`npm run build`** - Build for production (TypeScript compilation + Vite bundling)
- **`npm run lint`** - Run ESLint to check code quality
- **`npm run preview`** - Preview the production build locally

### Running Server Tasks

From the `server` directory:

- **`npm run dev`** - Start the development server with automatic restart (nodemon)

## Project Structure

```
Web/
├── client/                          # React frontend application
│   ├── src/
│   │   ├── components/             # Reusable React components
│   │   │   ├── Header/             # Main header with navigation
│   │   │   ├── Sidebar/            # Sidebar with tools and templates
│   │   │   ├── MainCanvas/         # Main canvas area
│   │   │   ├── DraggableComponent/ # Draggable canvas elements
│   │   │   └── ...
│   │   ├── Views/                  # Page components (Auth, Canvas)
│   │   ├── hooks/                  # Custom React hooks
│   │   │   ├── useCanvasSocket.ts # WebSocket connection for canvas
│   │   │   └── useUser.ts         # User authentication hook
│   │   ├── services/               # API and external service integrations
│   │   ├── context/                # React context for state management
│   │   ├── constants/              # Application constants and templates
│   │   ├── types.ts               # TypeScript type definitions
│   │   ├── App.tsx                # Main app component
│   │   └── main.tsx               # Application entry point
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── index.html
│
├── server/                          # Node.js/Express backend
│   ├── index.js                    # Server entry point
│   ├── socketHandler.js            # WebSocket/Socket.io handlers
│   ├── controllers/                # Route controllers
│   ├── models/                     # MongoDB data models
│   ├── managers/                   # Business logic managers
│   │   ├── CanvasManager.js       # Canvas state management
│   │   └── LockManager.js         # Item locking mechanism
│   ├── routes/                     # API routes
│   ├── services/                   # External service integrations
│   │   └── googleDrive.js         # Google Drive integration
│   ├── package.json
│   └── .env                        # Environment variables
│
├── package.json
└── README.md
```

## Features

### Canvas Editing
- Add and edit text with customizable font size, weight, and family
- Add shapes (rectangles, circles, triangles)
- Upload and position images
- Drawing tools (pen, marker, pencil)
- Resize and reposition elements with handles

### Design Customization
- Customize text properties (font, size, weight, color, background)
- Customize shape properties (fill color, border radius)
- Customize stroke properties for drawings
- Undo/Redo functionality

### Collaboration Features
- Real-time multi-user editing via WebSocket
- Item locking to prevent simultaneous edits
- Active user indicators in the header
- Live canvas synchronization

### Export and Share
- Download canvas as PNG with 2x scale for high quality
- Download canvas as PDF with auto-detected orientation
- Save designs to Google Drive (with authentication)
- Copy shareable links to clipboard

### Project Management
- Create and switch between multiple projects
- Rename projects
- Delete projects
- Templates for quick design creation

### User Authentication
- Email/password registration and login
- Google OAuth integration
- Guest user mode
- Persistent session management

## Some Issues you could face

### Port Already in Use

If the default ports are already in use:

**Client:** The Vite development server will automatically use the next available port.

**Server:** Change the PORT in `server/.env`:
```bash
PORT=5001
```

Then update `VITE_API_URL` in `client/.env.local`:
```bash
VITE_API_URL=http://localhost:5001
```

### CORS Errors When Connecting to Server

Verify `VITE_API_URL` matches your server's address and port in `client/.env.local`:
```bash
VITE_API_URL=http://localhost:5000
```

Restart both client and server after making changes.

### WebSocket Connection Fails

Ensure the server is running on the correct port. Check `socket.io-client` connection settings in `client/src/hooks/useCanvasSocket.ts`.

## Development Workflow

1. Make changes in either client or server
2. Client changes hot-reload automatically
3. Server changes require manual restart (unless using nodemon in dev)
4. Check for TypeScript errors: `npm run lint` in client
5. Test functionality by interacting with the canvas
6. Before committing: ensure `npm run build` passes

## Some Documentation

- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [Vite Documentation](https://vitejs.dev)
- [Express Documentation](https://expressjs.com)
- [Socket.io Documentation](https://socket.io/docs)
- [MongoDB Documentation](https://docs.mongodb.com)

## Support

For issues and questions, please refer to the project repository or contact us hehe actually the project admin or repo admin.
