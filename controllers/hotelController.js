const { getHotelDetails } = require('../services/openStreetMapService');
const { getHotelWithImages } = require('../services/imageService');

const getHotelById = async (req, res) => {
  try {
    const { hotelId } = req.params;
    
    if (!hotelId) {
      return res.status(400).json({ 
        error: 'Hotel ID is required',
        service: 'hotel-search'
      });
    }

    console.log(`🏨 [Hotel Service] Fetching details for hotel: ${hotelId}`);
    
    const hotelDetails = await getHotelDetails(hotelId);
    
    if (!hotelDetails) {
      return res.status(404).json({ 
        error: 'Hotel not found',
        hotelId,
        service: 'hotel-search'
      });
    }

    const hotelWithImages = await getHotelWithImages(hotelDetails);
    
    res.json({
      ...hotelWithImages,
      service: 'hotel-search',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('[Hotel Service] Details error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch hotel details',
      details: error.message,
      service: 'hotel-search'
    });
  }
};

module.exports = { getHotelById };