// CHANGE: Import from 'react-icons/hi2' for the check double icon
import { HiCheckCircle, HiChevronDoubleRight } from 'react-icons/hi';
import { HiOutlineCheckBadge } from 'react-icons/hi2'; 

// OR, if you want a simple double check that definitely exists in 'hi':
import { HiCheck } from 'react-icons/hi';

const MessageBubble = ({ message, isOwn }) => {
  const time = new Date(message.createdAt).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-2 group px-2`}>
      {!isOwn && (
        <div className="self-end mr-3 flex-shrink-0 mb-1">
          <img
            src={message.sender?.profileImage || `https://ui-avatars.com/api/?name=${message.sender?.name}&background=3b82f6&color=fff&size=64`}
            className="w-8 h-8 rounded-xl object-cover shadow-sm ring-2 ring-gray-50"
            alt={message.sender?.name}
          />
        </div>
      )}

      <div className={`relative max-w-[80%] sm:max-w-md px-5 py-3 rounded-[24px] transition-all duration-300 ${
        isOwn
          ? 'bg-primary-600 text-white rounded-br-none shadow-lg shadow-primary-600/10'
          : 'bg-white text-gray-900 rounded-bl-none shadow-sm border border-gray-100'
      }`}>
        <p className="text-sm font-medium leading-relaxed break-words">
          {message.content}
        </p>
        
        <div className={`flex items-center justify-end gap-1.5 mt-1 opacity-70`}>
          <span className="text-[9px] font-black uppercase tracking-tighter">
            {time}
          </span>
          {isOwn && (
            /* FIXED: Use HiCheck or similar if HiOutlineCheckDouble is missing */
            <HiCheck className="text-[10px]" />
          )}
        </div>

        <div className={`absolute bottom-0 w-4 h-4 -z-10 ${
          isOwn 
            ? 'right-0 bg-primary-600 rounded-full' 
            : 'left-0 bg-white border-l border-b border-gray-100 rounded-full'
        }`} />
      </div>
    </div>
  );
};

export default MessageBubble;