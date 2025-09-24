const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

const INTERNAL_API_BASE_URL = process.env.INTERNAL_API_URL || 'http://dakahlia-logistics.dakahlia.net:8000/api';

app.use(cors());
app.use(express.json());

// --- دالة توليد رقم الطلب (تم تحديثها بدقة النانو ثانية) ---
const generateOrderNumber = () => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  
  // process.hrtime.bigint() يعطي الوقت بدقة النانو ثانية
  // نأخذ آخر 6 أرقام لضمان عدم التكرار في نفس الثانية
  const nanoSeconds = process.hrtime.bigint().toString().slice(-6);

  return `REQ-${year}${month}${day}-${hours}${minutes}${seconds}-${nanoSeconds}`;
};


// === Routes (نقاط الوصول) ===

// 1. Endpoint لجلب قائمة المركبات
app.get('/api/vehicles', async (req, res) => {
  try {
    console.log('Fetching vehicles from internal API...');
    const response = await axios.get(`${INTERNAL_API_BASE_URL}/vehicle-data`);
    res.status(200).json(response.data);
  } catch (error) {
    console.error('Error fetching vehicles:', error.message);
    res.status(500).json({ message: 'Failed to fetch vehicles' });
  }
});

// 2. Endpoint لإنشاء طلب صيانة جديد
app.post('/api/requests', async (req, res) => {
  try {
    const { car_id, current_KM, users, issues, location } = req.body;

    if (!car_id || !current_KM || !users || !issues) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }
    
    const order_number = generateOrderNumber(); // استخدام الدالة المحدثة
    
    const payloadToSend = {
      order_number,
      car_id,
      current_KM,
      users,
      issues,
      location
    };
    
    console.log('Forwarding new request to internal API with payload:', payloadToSend);
    
    const response = await axios.post(`${INTERNAL_API_BASE_URL}/add-request`, payloadToSend);
    
    res.status(201).json({ message: 'Request created successfully!', data: response.data });

  } catch (error) {
    console.error('Error submitting request:', error.message);
    res.status(500).json({ message: 'Failed to submit request' });
  }
});


app.listen(PORT, () => {
  console.log(`Proxy server is running on port ${PORT}`);
});