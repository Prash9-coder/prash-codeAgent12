import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        // Only connect if we're in a real environment (not test)
        if (process.env.NODE_ENV === 'test') {
            return;
        }

        const serverUrl = import.meta.env.VITE_SERVER_URL || 'http://localhost:5000';

        console.log('🔌 Attempting to connect to:', serverUrl);

        try {
            const newSocket = io(serverUrl, {
                transports: ['websocket', 'polling'],
                timeout: 10000,
                reconnectionAttempts: 5,
                reconnectionDelay: 1000
            });

            newSocket.on('connect', () => {
                console.log('✅ Socket connected successfully');
                setConnected(true);
            });

            newSocket.on('disconnect', (reason) => {
                console.log('❌ Socket disconnected:', reason);
                setConnected(false);
            });

            newSocket.on('connect_error', (error) => {
                console.error('❌ Socket connection failed:', error.message);
                console.log('💡 This is normal if you dont need real-time features');
                setConnected(false);
            });

            newSocket.on('reconnect_attempt', (attempt) => {
                console.log(`🔄 Socket reconnection attempt ${attempt}`);
            });

            setSocket(newSocket);

            return () => {
                console.log('🧹 Cleaning up socket connection');
                newSocket.disconnect();
            };
        } catch (error) {
            console.error('❌ Failed to initialize socket:', error);
            setConnected(false);
        }
    }, []);

    const value = {
        socket,
        connected
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};