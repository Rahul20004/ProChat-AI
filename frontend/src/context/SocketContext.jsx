import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});
  const { user } = useAuth();

  // Increment unread count for a specific conversation
  const incrementUnread = useCallback((conversationId) => {
    setUnreadCounts((prev) => ({
      ...prev,
      [conversationId]: (prev[conversationId] || 0) + 1,
    }));
  }, []);

  // Clear unread count for a specific conversation (called when user opens it)
  const clearUnread = useCallback((conversationId) => {
    setUnreadCounts((prev) => {
      const next = { ...prev };
      delete next[conversationId];
      return next;
    });
  }, []);

  // Set full unread counts map (used on initial load from API)
  const setUnreadMap = useCallback((counts) => {
    setUnreadCounts(counts || {});
  }, []);

  useEffect(() => {
    if (user && user.token) {
      // Resolve socket server URL from Vite environment variables or fallback to localhost
      const rawSocketUrl =
        import.meta.env.VITE_SOCKET_URL ||
        (import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '') : '') ||
        'http://localhost:4002';
      const socketUrl = rawSocketUrl.replace(/\/+$/, '');

      // Initialize socket client with token authentication handshake & explicit transports for production (e.g. Render)
      const socketInstance = io(socketUrl, {
        auth: {
          token: user.token,
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
      });

      setSocket(socketInstance);

      // Listen for socket online users updates
      socketInstance.on('online_users', (users) => {
        setOnlineUsers(users);
      });

      // Log successful socket connection
      socketInstance.on('connect', () => {
        console.log('Connected to socket server');
      });

      // Cleanup function on unmount or user logout
      return () => {
        socketInstance.disconnect();
      };
    } else {
      // Disconnect socket if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUsers,
        unreadCounts,
        incrementUnread,
        clearUnread,
        setUnreadMap,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
