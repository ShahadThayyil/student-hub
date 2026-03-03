import { useState, useEffect } from 'react';
import { getConversations } from '../services/chatService';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';

const Chat = () => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const { clearNotifications } = useChat();

  useEffect(() => {
    clearNotifications();
    const loadConvos = async () => {
      try {
        const { data } = await getConversations();
        setConversations(data);
        if (data.length > 0) setActiveConversation(data[0]);
      } catch (err) { console.error(err); }
    };
    loadConvos();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-16">
      <div className="h-[calc(100vh-64px)] flex">
        <ChatList conversations={conversations} activeId={activeConversation?._id} onSelect={setActiveConversation} />
        <ChatWindow conversation={activeConversation} />
      </div>
    </div>
  );
};

export default Chat;