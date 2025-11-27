const express = require('express');
const { getHotelById } = require('../controllers/hotelController');
const router = express.Router();

// GET /api/hotel-search/hotels/:hotelId
router.get('/:hotelId', getHotelById);

module.exports = router;