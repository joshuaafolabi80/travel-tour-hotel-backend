const { searchHotelsInCity } = require('../services/openStreetMapService');
const { getHotelWithImages } = require('../services/imageService');

const searchHotels = async (req, res) => {
  try {
    const { city, limit = 20, offset = 0 } = req.query;
    
    if (!city) {
      return res.status(400).json({ 
        error: 'City parameter is required',
        example: '/api/hotel-search/search?city=Paris&limit=20&offset=0'
      });
    }

    console.log(`🔍 [Hotel Service] Searching hotels in: ${city}, Limit: ${limit}, Offset: ${offset}`);
    
    // Get all hotels for the city (we'll cache this for performance)
    const allHotels = await searchHotelsInCity(city, 500); // Increased to 500 hotels max
    
    // Implement pagination on our side
    const startIndex = parseInt(offset);
    const endIndex = startIndex + parseInt(limit);
    const paginatedHotels = allHotels.slice(startIndex, endIndex);
    
    console.log(`📊 [Hotel Service] Pagination: ${startIndex}-${endIndex} of ${allHotels.length} total hotels`);
    
    // Enhance paginated results with images
    const hotelsWithImages = await Promise.all(
      paginatedHotels.map(hotel => getHotelWithImages(hotel))
    );

    res.json({
      service: 'hotel-search',
      city,
      count: hotelsWithImages.length,
      total: allHotels.length,
      hasMore: endIndex < allHotels.length,
      offset: parseInt(offset),
      limit: parseInt(limit),
      hotels: hotelsWithImages,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[Hotel Service] Search error:', error);
    res.status(500).json({ 
      error: 'Failed to search hotels',
      details: error.message,
      service: 'hotel-search'
    });
  }
};

module.exports = { searchHotels };