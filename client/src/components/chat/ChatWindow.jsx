import { useEffect, useRef, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { getMessages } from '../../services/chatService';
import MessageBubble from './MessageBubble';

const ChatWindow = ({ conversation }) => {
  const { user } = useAuth();
  const { joinConversation, sendMessage, onReceiveMessage, emitTyping, onTyping } = useChat();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef();
  const typingTimer = useRef();
  const conversationId = conversation?._id;
  const recipient = conversation?.participants?.find(p => p._id !== user?._id);

  useEffect(() => {
    if (!conversationId) return;
    joinConversation(conversationId);
    const loadMessages = async () => {
      setLoading(true);
      try {
        const { data } = await getMessages(conversationId);
        setMessages(data);
      } catch (err) { console.error(err); }
      setLoading(false);
    };
    loadMessages();
    const unsub = onReceiveMessage((msg) => {
      if (msg.conversation === conversationId) setMessages(p => [...p, msg]);
    });
    onTyping((data) => {
      if (data.userId !== user?._id) {
        setIsTyping(!data.stopped);
        clearTimeout(typingTimer.current);
        typingTimer.current = setTimeout(() => setIsTyping(false), 3000);
      }
    });
    return () => unsub?.();
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(conversationId, input.trim());
    setInput('');
    emitTyping(conversationId, false);
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTyping(conversationId, true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => emitTyping(conversationId, false), 1500);
  };

  if (!conversation) return (
    <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500">
      <div className="text-center">
        <div className="text-6xl mb-4">💬</div>
        <p className="text-lg font-medium">Select a conversation</p>
        <p className="text-sm mt-1">Choose from your existing chats or start a new one</p>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3 bg-white dark:bg-gray-800">
        <img
          src={recipient?.profileImage || `https://ui-avatars.com/api/?name=${recipient?.name}&background=3b82f6&color=fff`}
          className="w-10 h-10 rounded-full object-cover" alt={recipient?.name}
        />
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{recipient?.name}</p>
          {isTyping && <p className="text-xs text-primary-500 animate-pulse">typing...</p>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50 dark:bg-gray-900">
        {loading ? (
          <div className="flex justify-center pt-8">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-400 pt-8 text-sm">
            Start your conversation with {recipient?.name}!
          </div>
        ) : messages.map(msg => (
          <MessageBubble key={msg._id} message={msg}
            isOwn={msg.sender?._id === user?._id || msg.sender === user?._id} />
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend}
        className="p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex gap-2">
        <input value={input} onChange={handleInputChange} placeholder="Type a message..."
          className="input flex-1" autoComplete="off" />
        <button type="submit" disabled={!input.trim()} className="btn-primary px-4 py-2.5 flex-shrink-0">
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;