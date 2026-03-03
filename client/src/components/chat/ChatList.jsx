import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';

const ChatList = ({ conversations, activeId, onSelect }) => {
  const { user } = useAuth();
  const { onlineUsers } = useChat();

  return (
    <div className="w-80 border-r border-gray-100 dark:border-gray-700 flex flex-col bg-white dark:bg-gray-800 overflow-hidden">
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <h2 className="font-bold text-gray-900 dark:text-white text-lg">Messages</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <div className="text-center p-8 text-gray-400 text-sm">
            No conversations yet.<br />Start chatting by visiting a listing!
          </div>
        ) : conversations.map(convo => {
          const other = convo.participants?.find(p => p._id !== user?._id);
          const isOnline = onlineUsers.includes(other?._id);
          return (
            <button key={convo._id} onClick={() => onSelect(convo)}
              className={`w-full text-left p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-50 dark:border-gray-700
                ${activeId === convo._id ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}>
              <div className="relative flex-shrink-0">
                <img
                  src={other?.profileImage || `https://ui-avatars.com/api/?name=${other?.name}&background=3b82f6&color=fff`}
                  className="w-11 h-11 rounded-full object-cover" alt={other?.name}
                />
                {isOnline && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white dark:border-gray-800" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{other?.name}</p>
                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {convo.lastMessage?.content || 'Start chatting...'}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ChatList;