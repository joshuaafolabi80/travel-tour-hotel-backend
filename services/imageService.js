const { getWikipediaImage } = require('./wikipediaService');

const genericImages = {
  luxury: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&h=300&fit=crop',
  budget: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=500&h=300&fit=crop',
  hostel: 'https://images.unsplash.com/photo-1586375300773-8384e3e4916f?w=500&h=300&fit=crop',
  resort: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500&h=300&fit=crop',
  default: 'https://images.unsplash.com/photo-1625244724120-1fd1d34d00f6?w=500&h=300&fit=crop'
};

const getHotelType = (hotel) => {
  if (hotel.details.stars >= 4) return 'luxury';
  if (hotel.details.stars <= 2) return 'budget';
  if (hotel.rawTags?.tourism === 'hostel') return 'hostel';
  if (hotel.rawTags?.tourism === 'apartment') return 'budget';
  return 'default';
};

const getGenericHotelImage = (hotel) => {
  const type = getHotelType(hotel);
  return genericImages[type] || genericImages.default;
};

const getHotelWithImages = async (hotelData) => {
  try {
    let image = await getWikipediaImage(hotelData.name);
    let imageSource = 'wikipedia';
    
    if (!image) {
      image = getGenericHotelImage(hotelData);
      imageSource = 'generic';
    }

    return {
      ...hotelData,
      image,
      imageSource
    };
    
  } catch (error) {
    console.error('[Hotel Search] Image service error:', error);
    return {
      ...hotelData,
      image: genericImages.default,
      imageSource: 'generic'
    };
  }
};

module.exports = { getHotelWithImages, getGenericHotelImage };