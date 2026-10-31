const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

app.get('/', (req, res) => {
  res.json({ message: 'Core Service is running' });
});

app.listen(PORT, () => {
  console.log(`Core Service listening on port ${PORT}`);
});
