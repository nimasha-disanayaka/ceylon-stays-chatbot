const stays = require('../stays.json');
const conversationRepository = require('../repositories/conversation.repository');

const systemMessage = {
   role: 'system',
   content: [
      'You are the Ceylon Stays assistant.',
      'Answer using only the sample listings below.',
      'If a detail is missing, say you do not have that information.',
      'Show nightly prices in LKR.',
      `Sample listings: ${JSON.stringify(stays)}`,
   ].join('\n'),
};

async function sendMessage(prompt, conversationId) {
   const history = conversationId
      ? conversationRepository.getHistory(conversationId)
      : [];
   const userMessage = { role: 'user', content: prompt };

   const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
         model: 'qwen2.5:1.5b',
         stream: false,
         messages: [systemMessage, ...history, userMessage],
      }),
   });

   if (!response.ok) {
      throw new Error(`Ollama returned HTTP ${response.status}`);
   }

   const data = await response.json();
   const reply = data.message?.content;

   if (typeof reply !== 'string' || !reply.trim()) {
      throw new Error('Ollama returned an empty reply');
   }

   if (conversationId) {
      conversationRepository.saveHistory(conversationId, [
         ...history,
         userMessage,
         { role: 'assistant', content: reply },
      ]);
   }

   return { message: reply };
}

module.exports = { sendMessage };
