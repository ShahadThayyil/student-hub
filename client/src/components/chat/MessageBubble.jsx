const MessageBubble = ({ message, isOwn }) => {
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
      {!isOwn && (
        <img
          src={message.sender?.profileImage || `https://ui-avatars.com/api/?name=${message.sender?.name}&background=3b82f6&color=fff&size=32`}
          className="w-7 h-7 rounded-full mr-2 self-end flex-shrink-0 object-cover"
          alt={message.sender?.name}
        />
      )}
      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl ${
        isOwn
          ? 'bg-primary-600 text-white rounded-br-sm'
          : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-sm shadow-sm border border-gray-100 dark:border-gray-600'
      }`}>
        <p className="text-sm leading-relaxed break-words">{message.content}</p>
        <p className={`text-xs mt-1 ${isOwn ? 'text-primary-200' : 'text-gray-400'} text-right`}>{time}</p>
      </div>
    </div>
  );
};

export default MessageBubble;