import { useState, useEffect, useRef } from 'react';
import { getConversations } from '../services/chatService';
import ChatList from '../components/chat/ChatList';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';
import { HiOutlineChatAlt2, HiOutlineUserGroup } from 'react-icons/hi';

const Chat = () => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const { clearNotifications } = useChat();
  const [loading, setLoading] = useState(true);
  
  // Use a ref to prevent multiple fetches during strict mode or re-renders
  const hasFetched = useRef(false);

  useEffect(() => {
    // 1. Only clear notifications once
    clearNotifications();

    // 2. Only fetch conversations if we haven't already
    if (!hasFetched.current) {
      const loadConvos = async () => {
        setLoading(true);
        try {
          const { data } = await getConversations();
          setConversations(data);
          if (data.length > 0) setActiveConversation(data[0]);
          
          // Mark as fetched to prevent loops
          hasFetched.current = true;
        } catch (err) { 
          console.error('Chat load error:', err); 
        } finally {
          setLoading(false);
        }
      };
      
      loadConvos();
    }
    
    // NOTE: Removed clearNotifications from dependency if it's not memoized in context
  }, []); 

  return (
    <div className="min-h-screen bg-white pt-20 pb-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto h-[calc(100vh-120px)]">
        <div className="h-full bg-gray-50/50 backdrop-blur-xl border border-gray-100 rounded-[40px] overflow-hidden flex shadow-[0_30px_100px_rgba(0,0,0,0.04)] relative">
          
          {/* Sidebar Area */}
          <div className="w-full md:w-80 lg:w-96 border-r border-gray-100 flex flex-col bg-white/50">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-black text-gray-950 tracking-tighter uppercase">Messages</h1>
                <p className="text-[10px] font-bold text-primary-500 uppercase tracking-widest mt-0.5">Active Campus Sync</p>
              </div>
              <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center text-xl">
                <HiOutlineChatAlt2 />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {loading ? (
                <div className="p-10 text-center animate-pulse">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mx-auto mb-4" />
                  <div className="h-2 w-24 bg-gray-200 rounded mx-auto" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-10 text-center">
                  <HiOutlineUserGroup className="text-4xl text-gray-200 mx-auto mb-4" />
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">No active sessions</p>
                </div>
              ) : (
                <ChatList 
                  conversations={conversations} 
                  activeId={activeConversation?._id} 
                  onSelect={setActiveConversation} 
                />
              )}
            </div>
          </div>

          {/* Main Window Area */}
          <div className="hidden md:flex flex-1 bg-white items-center justify-center relative">
            {activeConversation ? (
              <ChatWindow conversation={activeConversation} />
            ) : (
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto border border-gray-100">
                   <HiOutlineChatAlt2 className="text-3xl text-gray-200" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-gray-950 uppercase tracking-widest">Select a Conversation</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1">Encrypted Student-to-Student Protocol</p>
                </div>
              </div>
            )}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-500/5 blur-[120px] rounded-full pointer-events-none" />
          </div>

        </div>
      </div>
    </div>
  );
};

export default Chat;