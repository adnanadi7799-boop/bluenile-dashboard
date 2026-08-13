import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;
let currentToken: string | null = null;

// Extract base URL (origin only) for Socket.IO - it doesn't need the /api/v1 path
const getSocketUrl = () => {
    // Use separate socket URL if defined, otherwise extract origin from API URL
    if (import.meta.env.VITE_SOCKET_URL) {
        return import.meta.env.VITE_SOCKET_URL;
    }

    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    try {
        const url = new URL(apiUrl);
        return url.origin;
    } catch {
        return apiUrl;
    }
};

// Store listeners to attach when socket connects/reconnects
type Listener = { event: string; fn: (...args: any[]) => void };
let listeners: Listener[] = [];

export const addSocketListener = (event: string, fn: (...args: any[]) => void) => {
    // Avoid adding duplicates
    const exists = listeners.some(l => l.event === event && l.fn === fn);
    if (!exists) {
        listeners.push({ event, fn });
        if (socket) {
            socket.on(event, fn);
        }
    }
};

export const removeSocketListener = (event: string, fn: (...args: any[]) => void) => {
    listeners = listeners.filter(l => l.event !== event || l.fn !== fn);
    if (socket) {
        socket.off(event, fn);
    }
};

export const connectSocket = (token: string) => {
    if (!token) {
        console.warn("connectSocket called without a token — skipping");
        return;
    }

    // The server verifies the raw JWT, so never send a "Bearer " prefix here.
    const cleanToken = token.replace(/^Bearer\s+/i, "");

    if (socket) {
        // Same user and the socket is alive (or reconnecting) — nothing to do.
        if (currentToken === cleanToken && (socket.connected || socket.active)) {
            return;
        }
        // Different token or a dead socket — start fresh.
        disconnectSocket();
    }

    const socketUrl = getSocketUrl();
    currentToken = cleanToken;

    socket = io(socketUrl, {
        auth: { token: cleanToken },
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
    });

    // Attach pending listeners
    listeners.forEach(({ event, fn }) => {
        socket!.on(event, fn);
    });

    socket.on("connect", () => {
        console.log("🟢 Socket connected");
    });
    socket.on("disconnect", (reason) => {
        console.log("🔴 Socket disconnected:", reason);
    });
    socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error.message);
    });
};

export const disconnectSocket = () => {
    if (socket) {
        socket.removeAllListeners();
        socket.disconnect();
        socket = null;
        currentToken = null;
        console.log("🔴 Socket manually disconnected");
    }
};

export const getSocket = () => socket;
