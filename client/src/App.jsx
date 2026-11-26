import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function App() {
   const [conversationId] = useState(() => crypto.randomUUID());
   const [prompt, setPrompt] = useState('');
   const [messages, setMessages] = useState([]);
   const [isSending, setIsSending] = useState(false);
   const [error, setError] = useState('');

   async function handleSubmit(event) {
      event.preventDefault();

      const question = prompt.trim();
      if (!question || isSending) return;

      setIsSending(true);
      setError('');

      try {
         const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: question, conversationId }),
         });

         const data = await response.json();

         if (!response.ok) {
            throw new Error(data.message || 'Could not send your question.');
         }

         setMessages((previous) => [
            ...previous,
            { id: crypto.randomUUID(), role: 'You', text: question },
            {
               id: crypto.randomUUID(),
               role: 'Ceylon Stays',
               text: data.message,
            },
         ]);
         setPrompt('');
      } catch (error) {
         setError(error.message || 'Could not reach the chatbot.');
      } finally {
         setIsSending(false);
      }
   }

   return (
      <main className="mx-auto max-w-xl space-y-6 p-6">
         <header>
            <h1 className="text-3xl font-bold" style={{ color: '#0f172a' }}>
               Ceylon Stays Chatbot
            </h1>
            <p className="mt-2 text-slate-600">
               Ask about Ceylon Stays listings, guest capacity, and amenities.
            </p>
         </header>

         <section
            aria-label="Conversation"
            aria-live="polite"
            className="space-y-3"
         >
            {messages.map((message) => (
               <article key={message.id} className="rounded-lg border p-3">
                  <p className="text-sm font-semibold">{message.role}</p>
                  <p className="mt-1 whitespace-pre-wrap break-words">
                     {message.text}
                  </p>
               </article>
            ))}
         </section>

         <form onSubmit={handleSubmit} className="space-y-2">
            <label htmlFor="prompt" className="block text-sm font-medium">
               Your question
            </label>
            <div className="flex gap-2">
               <input
                  id="prompt"
                  className="min-w-0 flex-1 rounded-md border px-3 py-2"
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder="Which stay in Ella has Wi-Fi?"
                  maxLength={1000}
                  disabled={isSending}
               />
               <Button type="submit" disabled={isSending || !prompt.trim()}>
                  {isSending ? 'Sending…' : 'Send'}
               </Button>
            </div>
            {error && <p role="alert">{error}</p>}
         </form>
      </main>
   );
}
