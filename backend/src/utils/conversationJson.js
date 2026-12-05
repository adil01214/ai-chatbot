function conversationJson(conversation) {
  return {
    id: conversation.id,
    title: conversation.title,
    messages: conversation.messages.map((message) => message.toObject()),
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
}

module.exports = { conversationJson };
