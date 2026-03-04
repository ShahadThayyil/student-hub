import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';

const ChatList = ({ conversations, activeId, onSelect }) => {
  const { user } = useAuth();
  const { onlineUsers } = useChat();

  return (
    <div className="flex flex-col h-full bg-transparent overflow-hidden">
      {/* Scrollable Conversation Container */}
      <div className="flex-1 overflow-y-auto scrollbar-hide py-2">
        {conversations.length === 0 ? (
          <div className="text-center p-12 space-y-3">
            <div className="text-4xl grayscale opacity-20">💬</div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 leading-relaxed">
              No active sessions.<br /> Initiate contact via listings.
            </p>
          </div>
        ) : (
          <div className="px-3 space-y-1">
            {conversations.map(convo => {
              const other = convo.participants?.find(p => p._id !== user?._id);
              const isOnline = onlineUsers.includes(other?._id);
              const isActive = activeId === convo._id;

              return (
                <button 
                  key={convo._id} 
                  onClick={() => onSelect(convo)}
                  className={`w-full text-left p-4 flex items-center gap-4 rounded-[24px] transition-all duration-300 group
                    ${isActive 
                      ? 'bg-white shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-gray-100' 
                      : 'hover:bg-gray-100/50 border border-transparent'
                    }`}
                >
                  {/* Avatar with Status Protocol */}
                  <div className="relative flex-shrink-0">
                    <div className={`p-0.5 rounded-2xl transition-colors duration-300 ${isActive ? 'bg-primary-500' : 'bg-transparent group-hover:bg-gray-200'}`}>
                      <img
                        src={other?.profileImage || `https://ui-avatars.com/api/?name=${other?.name}&background=3b82f6&color=fff`}
                        className="w-12 h-12 rounded-[14px] object-cover border-2 border-white" 
                        alt={other?.name}
                      />
                    </div>
                    {isOnline && (
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-white shadow-sm" />
                    )}
                  </div>

                  {/* Message Content Area */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <p className={`text-sm font-black uppercase tracking-tight truncate transition-colors ${isActive ? 'text-gray-950' : 'text-gray-700'}`}>
                        {other?.name}
                      </p>
                      {convo.lastMessage && (
                        <span className="text-[9px] font-bold text-gray-400 uppercase">
                          {new Date(convo.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs truncate transition-colors ${isActive ? 'text-primary-600 font-bold' : 'text-gray-400 font-medium'}`}>
                      {convo.lastMessage?.content || 'Initialize connection...'}
                    </p>
                  </div>

                  {/* Active Indicator Pin */}
                  {isActive && (
                    <div className="w-1.5 h-6 bg-primary-600 rounded-full animate-in slide-in-from-right duration-500" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;