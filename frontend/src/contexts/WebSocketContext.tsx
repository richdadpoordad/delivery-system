"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketContextType {
  socket: Socket | null;
  connected: boolean;
  subscribe: (event: string, callback: (data: any) => void) => () => void;
  emit: (event: string, data: any) => void;
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting';
}

const WebSocketContext = createContext<WebSocketContextType>({
  socket: null,
  connected: false,
  subscribe: () => () => {},
  emit: () => {},
  connectionStatus: 'disconnected',
});

export function useWebSocket() {
  return useContext(WebSocketContext);
}

interface WebSocketProviderProps {
  children: React.ReactNode;
  token?: string | null;
}

export function WebSocketProvider({ children, token }: WebSocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'reconnecting'>('disconnected');
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!token) {
      console.log('[WebSocket] No token available, skipping connection');
      return;
    }

    console.log('[WebSocket] Initializing connection...');
    
    const socketInstance = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 10,
      timeout: 10000,
    });

    // Connection event handlers
    socketInstance.on('connect', () => {
      console.log('[WebSocket] ✅ Connected successfully');
      setConnected(true);
      setConnectionStatus('connected');
      
      // Start heartbeat
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }
      heartbeatIntervalRef.current = setInterval(() => {
        socketInstance.emit('ping');
      }, 30000); // Ping every 30 seconds
    });

    socketInstance.on('connected', (data) => {
      console.log('[WebSocket] Server confirmed connection:', data);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('[WebSocket] ❌ Disconnected:', reason);
      setConnected(false);
      setConnectionStatus('disconnected');
      
      // Clear heartbeat
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
        heartbeatIntervalRef.current = null;
      }
      
      // Auto-reconnect on network issues
      if (reason === 'io server disconnect') {
        // Server disconnected us, don't auto-reconnect
        console.log('[WebSocket] Server disconnected, manual reconnect required');
      } else {
        // Client-side disconnect or network issue, auto-reconnect
        console.log('[WebSocket] Will attempt to reconnect...');
      }
    });

    socketInstance.on('connect_error', (error) => {
      console.error('[WebSocket] Connection error:', error.message);
      setConnectionStatus('reconnecting');
    });

    socketInstance.on('reconnect', (attemptNumber) => {
      console.log(`[WebSocket] ✅ Reconnected after ${attemptNumber} attempts`);
      setConnected(true);
      setConnectionStatus('connected');
    });

    socketInstance.on('reconnect_attempt', (attemptNumber) => {
      console.log(`[WebSocket] Reconnection attempt ${attemptNumber}...`);
      setConnectionStatus('reconnecting');
    });

    socketInstance.on('reconnect_failed', () => {
      console.error('[WebSocket] ❌ Reconnection failed after all attempts');
      setConnectionStatus('disconnected');
    });

    socketInstance.on('pong', (data) => {
      // Heartbeat response (connection is alive)
    });

    setSocket(socketInstance);
    const reconnectTimeout = reconnectTimeoutRef.current;

    // Cleanup on unmount
    return () => {
      console.log('[WebSocket] Cleaning up connection');
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
      }
      socketInstance.close();
    };
  }, [token]);

  // Subscribe to events
  const subscribe = useCallback((event: string, callback: (data: any) => void) => {
    if (!socket) {
      console.warn(`[WebSocket] Cannot subscribe to "${event}" - socket not initialized`);
      return () => {};
    }

    console.log(`[WebSocket] Subscribed to event: ${event}`);
    socket.on(event, callback);

    // Return unsubscribe function
    return () => {
      console.log(`[WebSocket] Unsubscribed from event: ${event}`);
      socket.off(event, callback);
    };
  }, [socket]);

  // Emit events
  const emit = useCallback((event: string, data: any) => {
    if (!socket || !connected) {
      console.warn(`[WebSocket] Cannot emit "${event}" - not connected`);
      return;
    }

    console.log(`[WebSocket] Emitting event: ${event}`, data);
    socket.emit(event, data);
  }, [socket, connected]);

  const value: WebSocketContextType = {
    socket,
    connected,
    subscribe,
    emit,
    connectionStatus,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}
