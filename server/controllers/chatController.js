const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

exports.getOrCreateConversation = async (req, res) => {
  try {
    const { recipientId } = req.body;
    let convo = await Conversation.findOne({
      participants: { $all: [req.user._id, recipientId] },
    })
      .populate('participants', 'name profileImage')
      .populate('lastMessage');
    if (!convo) {
      convo = await Conversation.create({ participants: [req.user._id, recipientId] });
      await convo.populate('participants', 'name profileImage');
    }
    res.json(convo);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getConversations = async (req, res) => {
  try {
    const convos = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name profileImage')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 });
    res.json(convos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ conversation: req.params.conversationId })
      .populate('sender', 'name profileImage')
      .sort({ createdAt: 1 });
    await Message.updateMany(
      { conversation: req.params.conversationId, sender: { $ne: req.user._id }, isRead: false },
      { isRead: true }
    );
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};