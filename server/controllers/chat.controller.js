const { z } = require('zod');
const chatService = require('../services/chat.service');

const chatSchema = z.object({
   prompt: z
      .string()
      .trim()
      .min(1, 'Please enter a question.')
      .max(1000, 'Question must be 1,000 characters or fewer.'),
   conversationId: z
      .string()
      .trim()
      .min(1, 'Conversation ID cannot be empty.')
      .optional(),
});

async function sendMessage(req, res) {
   const result = chatSchema.safeParse(req.body);

   if (!result.success) {
      return res.status(400).json({
         message: result.error.issues[0].message,
      });
   }

   const { prompt, conversationId } = result.data;

   try {
      const reply = await chatService.sendMessage(prompt, conversationId);
      return res.json(reply);
   } catch (error) {
      console.error('Ollama request failed:', error.message);
      return res.status(502).json({
         message: 'Could not get a reply from the local AI model.',
      });
   }
}

module.exports = { sendMessage };
