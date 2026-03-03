import api from './api';

export const getOrCreateConversation = (recipientId) =>
  api.post('/chat/conversation', { recipientId });
export const getConversations = () => api.get('/chat/conversations');
export const getMessages = (conversationId) =>
  api.get(`/chat/messages/${conversationId}`);