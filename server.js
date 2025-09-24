const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

const INTERNAL_API_BASE_URL = process.env.INTERNAL_API_URL;

app.use(cors());
app.use(express.json());

const generateOrderNumber = () => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const nanoSeconds = process.hrtime.bigint().toString().slice(-6);
  return `REQ-${year}${month}${day}-${hours}${minutes}${seconds}-${nanoSeconds}`;
};

// === Routes ===

// 1. Vehicle List Endpoint
app.get('/api/vehicles', async (req, res) => {
  try {
    const response = await axios.get(`${INTERNAL_API_BASE_URL}/vehicle-data`);
    res.status(200).json(response.data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch vehicles' });
  }
});

// 2. New Maintenance Request Endpoint
app.post('/api/requests', async (req, res) => {
  try {
    const { car_id, current_KM, users, issues, location } = req.body;
    if (!car_id || !current_KM || !users || !issues) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }
    const order_number = generateOrderNumber();
    const payloadToSend = { order_number, car_id, current_KM, users, issues, location };
    await axios.post(`${INTERNAL_API_BASE_URL}/add-request`, payloadToSend);
    res.status(201).json({ message: 'Request created successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit request' });
  }
});

// 3. Login Endpoint (The Missing Part)
app.post('/api/login', async (req, res) => {
  try {
    const response = await axios.post(`${INTERNAL_API_BASE_URL}/login`, req.body);
    res.status(200).json(response.data);
  } catch (error) {
    res.status(error.response?.status || 500).json(error.response?.data || { message: 'Login failed on proxy' });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server is running on port ${PORT}`);
});
