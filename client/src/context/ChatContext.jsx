import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { token, user } = useAuth();
  const socketRef = useRef(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);

  useEffect(() => {
    if (!token) return;
    socketRef.current = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
    });
    const socket = socketRef.current;
    socket.on('users:online', (users) => setOnlineUsers(users));
    socket.on('user:online', ({ userId }) => setOnlineUsers(p => [...new Set([...p, userId])]));
    socket.on('user:offline', ({ userId }) => setOnlineUsers(p => p.filter(id => id !== userId)));
    socket.on('notification:message', (data) => {
      if (data.conversationId !== activeConversation?._id) {
        setNotifications(p => [...p, data]);
      }
    });
    return () => socket.disconnect();
  }, [token]);

  const joinConversation = (conversationId) => {
    socketRef.current?.emit('conversation:join', conversationId);
  };

  const sendMessage = (conversationId, content) => {
    socketRef.current?.emit('message:send', { conversationId, content });
  };

  const onReceiveMessage = (cb) => {
    socketRef.current?.on('message:receive', cb);
    return () => socketRef.current?.off('message:receive', cb);
  };

  const emitTyping = (conversationId, isTyping) => {
    socketRef.current?.emit(isTyping ? 'typing:start' : 'typing:stop', { conversationId });
  };

  const onTyping = (cb) => {
    socketRef.current?.on('typing:start', cb);
    socketRef.current?.on('typing:stop', (data) => cb({ ...data, stopped: true }));
  };

  const clearNotifications = () => setNotifications([]);

  return (
    <ChatContext.Provider value={{
      socket: socketRef.current, onlineUsers, notifications, activeConversation,
      setActiveConversation, joinConversation, sendMessage, onReceiveMessage,
      emitTyping, onTyping, clearNotifications,
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);