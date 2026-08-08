import { Server } from 'socket.io';
import http from 'http';
import express from 'express';
import jwt from 'jsonwebtoken';

const app = express();

const server = http.createServer(app);
const allowedOrigins = [
    'http://localhost:5173',
    'https://nitwerse.onrender.com',
    process.env.CLIENT_URL,
].filter(Boolean);

const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

function parseCookies(cookieHeader) {
    const out = {};
    if (!cookieHeader) return out;
    cookieHeader.split(';').forEach((part) => {
        const trimmed = part.trim();
        const eq = trimmed.indexOf('=');
        if (eq === -1) return;
        const key = trimmed.slice(0, eq);
        const val = trimmed.slice(eq + 1);
        out[key] = decodeURIComponent(val);
    });
    return out;
}

io.use((socket, next) => {
    try {
        const cookies = parseCookies(socket.handshake.headers.cookie);
        const token = cookies.jwt;
        if (!token) {
            return next(new Error('Unauthorized'));
        }
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decode.userId.toString();
        next();
    } catch {
        next(new Error('Unauthorized'));
    }
});

export const getReciverSocketId = (receverId) => {
    return userSocketmap[receverId.toString()];
};

const userSocketmap = {};

io.on('connection', (socket) => {
    const userId = socket.userId;

    userSocketmap[userId] = socket.id;
    io.emit('getOnlineUsers', Object.keys(userSocketmap));

    socket.on('joinRoom', (roomId) => {
        socket.join(roomId);
    });

    socket.on('disconnect', () => {
        delete userSocketmap[userId];
        io.emit('getOnlineUsers', Object.keys(userSocketmap));
    });
});

export { app, io, server };
