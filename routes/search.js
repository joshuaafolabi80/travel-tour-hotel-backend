const express = require('express');
const { searchHotels } = require('../controllers/searchController');
const router = express.Router();

// GET /api/hotel-search/search?city=Paris&limit=20
router.get('/', searchHotels);

module.exports = router;