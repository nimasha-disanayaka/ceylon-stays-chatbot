# Ceylon Stays Chatbot

A full-stack chatbot that answers questions about accommodation listings in Sri Lanka. It fetches active listings from the deployed Ceylon Stays API and uses a local Qwen model through Ollama to answer general listing questions.

## Features

- Ask about guest capacity, Wi-Fi, breakfast, and other listing amenities.
- Ask follow-up questions in the same conversation.
- Fetch current records from the Ceylon Stays listings API.
- Read the listing name and guest capacity directly from the matching record for the Ella two-queen-bed search.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, and shadcn/ui
- **Backend:** Node.js, Express, and Zod
- **Local AI:** Ollama with `qwen2.5:1.5b`

## Run Locally

Install Node.js 24 and Ollama, then open the Ollama app. From the project root, run:

```powershell
ollama pull qwen2.5:1.5b
npm ci
npm --prefix server ci
npm --prefix client ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Keep Ollama and the development servers running. The deployed Ceylon Stays API needs to be reachable for the chatbot to fetch listings.

## Try It

Ask this question in the chat:

> Which stay in Ella has two queen beds, and how many guests can it accommodate?

With the current demo listings, the expected reply is:

> Valley Family Chalet [DEMO] has two queen beds and accommodates up to 4 guests.

You can also ask whether the Deluxe Mountain View Suite in Ella has Wi-Fi and breakfast.

## How It Works

1. React sends the question and conversation ID to the Express API.
2. Express validates the request with Zod and fetches active listings from the deployed Ceylon Stays API.
3. For the Ella two-queen-bed search, Express builds the reply from the matching listing record. For other questions, it sends the listing data and recent conversation history to Qwen through Ollama.
4. React displays the reply. Conversation history is stored in server memory and clears when the backend restarts.

Listings marked `[DEMO]` are demonstration records. Date-specific availability checks and bookings are outside the current scope.
