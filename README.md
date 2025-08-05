# ChatRoom - Real-time Chat Application

A modern, real-time chat application built with React, Socket.IO, and Express.js.

## Features

- **Real-time messaging** using Socket.IO
- **User join/leave notifications** with floating notifications
- **Typing indicators** showing when users are typing
- **Online user count** display
- **Modern UI** with glassmorphism design
- **Responsive design** for mobile and desktop
- **Auto-scroll** to latest messages
- **Smooth animations** and transitions

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Installation

1. **Clone the repository** (if not already done)
   ```bash
   git clone <repository-url>
   cd chat_room
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd services
   npm install
   cd ..
   ```

## Running the Application

### Option 1: Run both servers simultaneously

1. **Start the backend server** (in one terminal):
   ```bash
   cd services
   npm start
   ```
   The backend will run on `http://localhost:3001`

2. **Start the frontend development server** (in another terminal):
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`

### Option 2: Run backend in development mode

1. **Start the backend server with auto-restart**:
   ```bash
   cd services
   npm run dev
   ```

2. **Start the frontend**:
   ```bash
   npm run dev
   ```

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Enter your name to join the chat
3. Start messaging in real-time!
4. Open multiple browser tabs/windows to test with multiple users

## Features in Action

- **Real-time messaging**: Messages appear instantly for all connected users
- **User notifications**: See when users join or leave the chat
- **Typing indicators**: See when someone is typing a message
- **Online count**: View how many users are currently online
- **Responsive design**: Works seamlessly on mobile and desktop

## Technology Stack

- **Frontend**: React 19, Vite, Socket.IO Client
- **Backend**: Node.js, Express.js, Socket.IO
- **Styling**: CSS3 with modern design patterns

## Project Structure

```
chat_room/
├── src/                 # Frontend React application
│   ├── App.jsx         # Main chat component
│   ├── App.css         # Styles
│   └── main.jsx        # React entry point
├── services/           # Backend server
│   ├── index.js        # Socket.IO server
│   └── package.json    # Backend dependencies
├── package.json        # Frontend dependencies
└── README.md          # This file
```

## Development

- The frontend uses Vite for fast development
- The backend uses nodemon for auto-restart during development
- Socket.IO handles all real-time communication
- CORS is configured for local development

## Troubleshooting

- **Connection issues**: Make sure both servers are running on the correct ports
- **Port conflicts**: Change the port in `services/index.js` if port 3001 is in use
- **Dependencies**: Run `npm install` in both directories if you encounter module errors

## License

This project is open source and available under the MIT License.
