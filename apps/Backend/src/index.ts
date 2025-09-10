import express, { Request, Response } from 'express';
import router from './routers/router';
import board from './routers/Board';
import cors from 'cors';
import http from 'http';
import { Server, Socket } from "socket.io";
import live from './routers/liveblock';
import { DefaultEventsMap } from 'socket.io/dist/typed-events';

const app = express();
const port = 3210;

app.use(cors());
// Middleware to parse JSON
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Routes
app.use('/', router);
app.use('/board', board);
app.use('/live', live);

// Interface definitions
interface User {
  id: string;
  muted: boolean;
}

interface Room {
  users: {
    [userId: string]: User;
  };
}

// Define custom socket interface with our properties
interface CustomSocket extends Socket {
  roomId?: string;
  userId?: string;
}

interface ServerToClientEvents {
  'user-joined': (userId: string) => void;
  'user-left': (userId: string) => void;
  'room-state': (users: Record<string, User>) => void;
  'user-mute-changed': (userId: string, muted: boolean) => void;
  'audio-data': (userId: string, data: number[]) => void;
}

interface ClientToServerEvents {
  'join-room': (roomId: string, userId: string) => void;
  'toggle-mute': (muted: boolean) => void;
  'audio-data': (data: number[]) => void;
}

// Room storage
const rooms: { [roomId: string]: Room } = {};

// Socket.IO connection handling
io.on('connection', (socket: CustomSocket) => {
  console.log('User connected:', socket.id);
  
  // Join a room
  socket.on('join-room', (roomId: string, userId: string) => {
    console.log(`User ${userId} joining room ${roomId}`);
    
    // Create room if it doesn't exist
    if (!rooms[roomId]) {
      rooms[roomId] = {
        users: {}
      };
    }
    
    // Add user to room with unmuted status by default
    rooms[roomId].users[userId] = {
      id: userId,
      muted: false
    };
    
    socket.join(roomId);
    socket.roomId = roomId;
    socket.userId = userId;
    
    // Notify everyone in the room about the new user
    io.to(roomId).emit('user-joined', userId);
    
    // Send current room state to the new user
    socket.emit('room-state', rooms[roomId].users);
  });
  
  // Handle user mute/unmute actions
  socket.on('toggle-mute', (muted: boolean) => {
    const { roomId, userId } = socket;
    console.log(`User ${userId} in room ${roomId} changed mute state to: ${muted}`);
    if (roomId && userId && rooms[roomId] && rooms[roomId].users[userId]) {
      
      rooms[roomId].users[userId].muted = muted;
      
      // Broadcast mute status change to all users in the room
      io.to(roomId).emit('user-mute-changed', userId, muted);
    }
  });
  
  // Handle audio data transmission
  socket.on('audio-data', (data: number[]) => {
    const { roomId, userId } = socket;
    if (roomId && userId && rooms[roomId] && rooms[roomId].users[userId]) {
      if (!rooms[roomId].users[userId].muted) {
        // Broadcast to all users in the room except sender
        socket.to(roomId).emit('audio-data', userId, data);
      }
      else {
        console.log(`Blocked audio from muted user ${userId}`);
      }
    }
  });
  
  // Handle user disconnect
  socket.on('disconnect', () => {
    const { roomId, userId } = socket;
    console.log(`User disconnected: ${userId}`);
    
    if (roomId && userId && rooms[roomId] && rooms[roomId].users[userId]) {
      // Remove user from room
      delete rooms[roomId].users[userId];
      
      // Notify everyone in the room about the user leaving
      io.to(roomId).emit('user-left', userId);
      
      // Clean up empty rooms
      if (Object.keys(rooms[roomId].users).length === 0) {
        delete rooms[roomId];
        console.log(`Room ${roomId} deleted as it's empty`);
      }
    }
  });
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});