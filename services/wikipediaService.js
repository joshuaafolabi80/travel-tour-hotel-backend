const axios = require('axios');

// Get Wikipedia image for a hotel
const getWikipediaImage = async (hotelName) => {
  try {
    // Clean the hotel name for Wikipedia search
    const cleanName = hotelName.replace(/[^a-zA-Z0-9 ]/g, '').trim();
    
    // Search Wikipedia for the hotel
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanName)}&format=json`;
    const searchResponse = await axios.get(searchUrl);
    
    if (!searchResponse.data.query.search.length) {
      return null;
    }

    const pageTitle = searchResponse.data.query.search[0].title;
    
    // Get page images
    const imageUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=pageimages&format=json&pithumbsize=500`;
    const imageResponse = await axios.get(imageUrl);
    
    const pages = imageResponse.data.query.pages;
    const pageId = Object.keys(pages)[0];
    const thumbnail = pages[pageId].thumbnail;
    
    return thumbnail ? thumbnail.source : null;
    
  } catch (error) {
    console.error('Wikipedia image error:', error);
    return null;
  }
};

module.exports = { getWikipediaImage };