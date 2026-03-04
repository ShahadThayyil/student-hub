import { useEffect, useRef, useState } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { getMessages } from '../../services/chatService';
import MessageBubble from './MessageBubble';
// FIXED: Added HiOutlineSparkles and HiOutlineChatAlt2 to the import list
import { 
  HiOutlinePaperAirplane, 
  HiOutlineDotsVertical, 
  HiOutlineInformationCircle,
  HiOutlineSparkles,
  HiOutlineChatAlt2
} from 'react-icons/hi';
import toast from 'react-hot-toast';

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
      } catch (err) { 
        console.error(err); 
      }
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
  }, [conversationId, joinConversation, onReceiveMessage, onTyping, user?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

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
    <div className="flex-1 flex items-center justify-center bg-white">
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto border border-gray-100">
          <HiOutlineChatAlt2 className="text-3xl text-gray-200" />
        </div>
        <div>
          <h3 className="text-sm font-black text-gray-950 uppercase tracking-widest">Secure Connection</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mt-1 italic">
            Select a peer to initialize messaging
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      {/* --- HEADER --- */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={recipient?.profileImage || `https://ui-avatars.com/api/?name=${recipient?.name}&background=3b82f6&color=fff`}
              className="w-11 h-11 rounded-2xl object-cover ring-2 ring-gray-50 shadow-sm" 
              alt={recipient?.name}
            />
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
          </div>
          <div>
            <p className="font-black text-gray-950 text-sm uppercase tracking-tight">{recipient?.name}</p>
            {isTyping ? (
              <p className="text-[10px] font-bold text-primary-600 uppercase tracking-widest animate-pulse">Signals Incoming...</p>
            ) : (
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Secure Peer Session</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="w-10 h-10 rounded-xl hover:bg-gray-50 flex items-center justify-center text-gray-400 transition-colors">
            <HiOutlineInformationCircle className="text-xl" />
          </button>
          <button className="w-10 h-10 rounded-xl hover:bg-gray-50 flex items-center justify-center text-gray-400 transition-colors">
            <HiOutlineDotsVertical className="text-xl" />
          </button>
        </div>
      </div>

      {/* --- MESSAGES --- */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/30 scrollbar-hide">
        {loading ? (
          <div className="flex justify-center pt-10">
            <div className="w-8 h-8 border-2 border-primary-600 border-t-transparent rounded-full animate-spin shadow-sm" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center pt-20 text-center opacity-40">
            <HiOutlineSparkles className="text-4xl mb-3" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Previous Transmissions</p>
            <p className="text-[9px] font-bold uppercase mt-1">Start your encrypted conversation now</p>
          </div>
        ) : (
          <>
            <div className="flex justify-center my-8">
               <span className="px-4 py-1 bg-white border border-gray-100 rounded-full text-[9px] font-black text-gray-400 uppercase tracking-widest shadow-sm">
                 Encrypted Session Start
               </span>
            </div>
            {messages.map(msg => (
              <MessageBubble 
                key={msg._id} 
                message={msg}
                isOwn={msg.sender?._id === user?._id || msg.sender === user?._id} 
              />
            ))}
          </>
        )}
        {isTyping && (
          <div className="flex gap-2 items-center text-primary-600 ml-2">
             <div className="flex gap-1">
                <span className="w-1 h-1 bg-primary-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1 h-1 bg-primary-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1 h-1 bg-primary-600 rounded-full animate-bounce" />
             </div>
             <span className="text-[9px] font-black uppercase tracking-tighter italic opacity-60">Recipient is typing</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* --- INPUT --- */}
      <div className="p-6 bg-white border-t border-gray-100">
        <form onSubmit={handleSend} className="flex gap-3 items-center">
          <div className="flex-1 relative group">
            <input 
              value={input} 
              onChange={handleInputChange} 
              placeholder="Type your secure message..."
              className="w-full pl-6 pr-6 py-4 bg-gray-50 border border-transparent rounded-[24px] focus:bg-white focus:border-primary-500/30 focus:ring-4 focus:ring-primary-500/5 transition-all outline-none text-sm font-medium" 
              autoComplete="off" 
            />
          </div>
          <button 
            type="submit" 
            disabled={!input.trim()} 
            className="w-14 h-14 bg-primary-600 text-white rounded-[20px] flex items-center justify-center shadow-xl shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-90 disabled:opacity-30 disabled:shadow-none flex-shrink-0"
          >
            <HiOutlinePaperAirplane className="text-xl rotate-90" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;