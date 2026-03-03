const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const jwt = require('jsonwebtoken');

const onlineUsers = new Map();

const socketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.userId}`);
    onlineUsers.set(socket.userId, socket.id);

    io.emit('user:online', { userId: socket.userId });
    socket.emit('users:online', Array.from(onlineUsers.keys()));

    socket.on('conversation:join', (conversationId) => {
      socket.join(conversationId);
    });

    socket.on('message:send', async (data) => {
      try {
        const { conversationId, content } = data;
        const message = await Message.create({
          conversation: conversationId,
          sender: socket.userId,
          content,
        });
        await message.populate('sender', 'name profileImage');

        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: message._id,
          lastMessageAt: new Date(),
        });

        io.to(conversationId).emit('message:receive', message);

        const convo = await Conversation.findById(conversationId);
        convo.participants.forEach(pid => {
          if (pid.toString() !== socket.userId) {
            const recipientSocket = onlineUsers.get(pid.toString());
            if (recipientSocket) {
              io.to(recipientSocket).emit('notification:message', {
                conversationId,
                sender: message.sender,
                content: message.content,
              });
            }
          }
        });
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    socket.on('typing:start', ({ conversationId }) => {
      socket.to(conversationId).emit('typing:start', { userId: socket.userId });
    });

    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(conversationId).emit('typing:stop', { userId: socket.userId });
    });

    socket.on('disconnect', () => {
      onlineUsers.delete(socket.userId);
      io.emit('user:offline', { userId: socket.userId });
      console.log(`❌ User disconnected: ${socket.userId}`);
    });
  });
};

module.exports = socketHandler;