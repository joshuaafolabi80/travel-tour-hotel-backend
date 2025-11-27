const axios = require('axios');

// Simple in-memory cache to avoid re-fetching same city multiple times
const searchCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const searchHotelsInCity = async (city, maxLimit = 500) => {
  try {
    // Check cache first
    const cacheKey = `${city.toLowerCase()}_${maxLimit}`;
    const cached = searchCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log(`📦 [Hotel Service] Using cached results for: ${city}`);
      return cached.data;
    }

    console.log(`🌐 [Hotel Service] Fetching hotels for: ${city}`);
    
    // First, geocode the city to get coordinates
    const geocodeUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`;
    const geocodeResponse = await axios.get(geocodeUrl);
    
    if (!geocodeResponse.data || geocodeResponse.data.length === 0) {
      throw new Error(`City "${city}" not found`);
    }

    const cityData = geocodeResponse.data[0];
    const lat = cityData.lat;
    const lon = cityData.lon;

    console.log(`📍 [Hotel Service] City coordinates: ${lat}, ${lon}`);

    // Search for hotels with increased radius and limit
    const query = `
      [out:json];
      (
        node["tourism"="hotel"](around:20000,${lat},${lon});
        node["tourism"="hostel"](around:20000,${lat},${lon});
        node["tourism"="apartment"](around:20000,${lat},${lon});
        node["tourism"="guest_house"](around:20000,${lat},${lon});
        node["tourism"="motel"](around:20000,${lat},${lon});
      );
      out body ${maxLimit};
    `;

    const overpassUrl = 'https://overpass-api.de/api/interpreter';
    const response = await axios.post(overpassUrl, query);
    
    const hotels = response.data.elements.map(element => ({
      id: element.id,
      type: element.type,
      name: element.tags?.name || 'Unnamed Hotel',
      latitude: element.lat,
      longitude: element.lon,
      address: {
        street: element.tags?.['addr:street'],
        housenumber: element.tags?.['addr:housenumber'],
        city: element.tags?.['addr:city'] || city,
        postcode: element.tags?.['addr:postcode'],
        country: element.tags?.['addr:country']
      },
      contact: {
        phone: element.tags?.phone,
        website: element.tags?.website,
        email: element.tags?.email
      },
      amenities: {
        wifi: !!element.tags?.internet_access,
        parking: !!element.tags?.parking,
        pool: !!element.tags?.pool,
        restaurant: !!element.tags?.restaurant,
        air_conditioning: !!element.tags?.air_conditioning
      },
      details: {
        stars: element.tags?.stars ? parseInt(element.tags.stars) : null,
        rooms: element.tags?.rooms ? parseInt(element.tags.rooms) : null,
        operator: element.tags?.operator,
        brand: element.tags?.brand
      },
      rawTags: element.tags
    }));

    console.log(`✅ [Hotel Service] Found ${hotels.length} hotels in ${city}`);

    // Cache the results
    searchCache.set(cacheKey, {
      data: hotels,
      timestamp: Date.now()
    });

    return hotels;
    
  } catch (error) {
    console.error('OpenStreetMap search error:', error);
    throw new Error(`Failed to search hotels in ${city}: ${error.message}`);
  }
};

// Get detailed information for a specific hotel
const getHotelDetails = async (hotelId) => {
  const query = `
    [out:json];
    node(${hotelId});
    out body;
  `;

  try {
    const overpassUrl = 'https://overpass-api.de/api/interpreter';
    const response = await axios.post(overpassUrl, query);
    
    if (!response.data.elements || response.data.elements.length === 0) {
      return null;
    }

    const element = response.data.elements[0];
    return {
      id: element.id,
      type: element.type,
      name: element.tags?.name || 'Unnamed Hotel',
      latitude: element.lat,
      longitude: element.lon,
      address: {
        street: element.tags?.['addr:street'],
        housenumber: element.tags?.['addr:housenumber'],
        city: element.tags?.['addr:city'],
        postcode: element.tags?.['addr:postcode'],
        country: element.tags?.['addr:country']
      },
      contact: {
        phone: element.tags?.phone,
        website: element.tags?.website,
        email: element.tags?.email
      },
      amenities: {
        wifi: !!element.tags?.internet_access,
        parking: !!element.tags?.parking,
        pool: !!element.tags?.pool,
        restaurant: !!element.tags?.restaurant,
        air_conditioning: !!element.tags?.air_conditioning
      },
      details: {
        stars: element.tags?.stars ? parseInt(element.tags.stars) : null,
        rooms: element.tags?.rooms ? parseInt(element.tags.rooms) : null,
        operator: element.tags?.operator,
        brand: element.tags?.brand
      },
      rawTags: element.tags
    };
    
  } catch (error) {
    console.error('OpenStreetMap details error:', error);
    throw new Error(`Failed to fetch hotel details: ${error.message}`);
  }
};

module.exports = { searchHotelsInCity, getHotelDetails };