const express = require('express');
const chatRoutes = require('./routes/chat.routes');

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
   res.send('Ceylon Stays Chatbot API is running');
});

app.get('/api/hello', (req, res) => {
   res.json({ message: 'React connected to Ceylon Stays API!' });
});

app.use('/api', chatRoutes);

app.listen(3001, () => {
   console.log('Server running at http://localhost:3001');
});
