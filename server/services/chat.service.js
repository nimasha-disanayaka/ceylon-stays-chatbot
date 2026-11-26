const conversationRepository = require('../repositories/conversation.repository');

const listingsUrl =
   'https://ceylon-stays-nimasha.duckdns.org/api/listings/search';

async function getLiveListings() {
   const response = await fetch(listingsUrl, {
      signal: AbortSignal.timeout(10000),
   });

   if (!response.ok) {
      throw new Error(`Ceylon Stays API returned HTTP ${response.status}`);
   }

   const data = await response.json();

   if (!Array.isArray(data.listings)) {
      throw new Error('Ceylon Stays API did not return a listings array');
   }

   return data.listings
      .filter((listing) => listing.isActive === true)
      .map((listing) => ({
         name: listing.name,
         property: listing.business?.name,
         propertyType: listing.business?.type,
         address: listing.business?.address,
         maxGuests: listing.maxGuests,
         amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
         description: listing.description,
      }));
}

async function getModelReply(listings, history, userMessage) {
   const systemMessage = {
      role: 'system',
      content: [
         'You are the Ceylon Stays assistant.',
         'Answer using only the current listings below.',
         'Use exact listing names and identify demo listings as demos.',
         'Take each listing name, guest count, and amenities from the same listing record.',
         'For prices, use only amounts explicitly stated in the listing description.',
         'Keep approximate prices labelled as approximate.',
         'If a detail is missing, say you do not have that information.',
         'Active listings do not confirm availability for specific dates.',
         `Current listings: ${JSON.stringify(listings)}`,
      ].join('\n'),
   };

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

   return reply;
}

async function sendMessage(prompt, conversationId) {
   const listings = await getLiveListings();
   const history = conversationId
      ? conversationRepository.getHistory(conversationId)
      : [];
   const userMessage = { role: 'user', content: prompt };

   const asksForEllaQueenBeds =
      /\bella\b/i.test(prompt) && /\b(?:two|2) queen beds\b/i.test(prompt);

   let reply;

   if (asksForEllaQueenBeds) {
      const matches = listings.filter(
         (listing) =>
            /\bella\b/i.test(listing.address ?? '') &&
            listing.amenities.some(
               (amenity) =>
                  typeof amenity === 'string' &&
                  /^(?:two|2) queen beds$/i.test(amenity.trim())
            )
      );

      reply = matches.length
         ? matches
              .map(
                 (listing) =>
                    `${listing.name} has two queen beds and accommodates up to ${listing.maxGuests} guests.`
              )
              .join('\n')
         : 'I could not find a listing in Ella with two queen beds.';
   } else {
      reply = await getModelReply(listings, history, userMessage);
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
