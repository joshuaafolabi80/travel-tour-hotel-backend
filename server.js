const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;
const API_PREFIX = process.env.HOTEL_SEARCH_API_PREFIX || '/api/hotel-search';

// Middleware
app.use(cors());
app.use(express.json());

// Hotel Search Routes
app.use(`${API_PREFIX}/search`, require('./routes/search'));
app.use(`${API_PREFIX}/hotels`, require('./routes/hotels'));

// Health checks
app.get(`${API_PREFIX}/health`, (req, res) => {
  res.json({ 
    status: 'Hotel Search Service is running!',
    service: 'hotel-search',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'Hotel Search Microservice is operational',
    service: 'hotel-search-microservice',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Hotel Search Microservice',
    endpoints: {
      search: `${API_PREFIX}/search?city=Paris`,
      hotelDetails: `${API_PREFIX}/hotels/:hotelId`,
      health: `${API_PREFIX}/health`
    },
    documentation: 'Dedicated hotel search service for Conclave App'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('[Hotel Service Error]:', error);
  res.status(500).json({
    error: 'Hotel search service error',
    message: error.message,
    service: 'hotel-search'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    service: 'hotel-search',
    availableEndpoints: [
      `GET ${API_PREFIX}/search?city=Paris`,
      `GET ${API_PREFIX}/hotels/:hotelId`,
      `GET ${API_PREFIX}/health`
    ]
  });
});

app.listen(PORT, () => {
  console.log(`🏨 Hotel Search Microservice running on port ${PORT}`);
  console.log(`🌐 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 API Base: http://localhost:${PORT}${API_PREFIX}`);
  console.log(`⚡ Dedicated service for Conclave App`);
});