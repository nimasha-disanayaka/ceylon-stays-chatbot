const conversations = new Map();

function getHistory(conversationId) {
   return conversations.get(conversationId) ?? [];
}

function saveHistory(conversationId, messages) {
   conversations.set(conversationId, messages.slice(-10));
}

module.exports = { getHistory, saveHistory };
