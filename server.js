const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const liteApi = require("liteapi-node-sdk");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Middleware
app.use(cors({
  origin: [
    "https://the-conclave-academy.netlify.app",
    "http://localhost:3000"
  ]
}));

app.use(bodyParser.json());
app.use(express.static('public'));

// Environment variables for production
const prod_apiKey = process.env.PROD_API_KEY;
const sandbox_apiKey = process.env.SAND_API_KEY;

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    service: "Hotel Search API",
    timestamp: new Date().toISOString()
  });
});

// GLOBAL CITY-BASED HOTEL SEARCH
app.get("/api/hotel-search/search-hotels", async (req, res) => {
  console.log("🌍 Global city-based hotel search endpoint hit");
  const { city, country, environment, page = 0 } = req.query;
  
  const apiKey = environment == "sandbox" ? sandbox_apiKey : prod_apiKey;
  const sdk = liteApi(apiKey);

  try {
    console.log(`🔍 Searching hotels in ${city}, ${country}, page ${page}`);

    if (!city || !country) {
      return res.status(400).json({ 
        success: false,
        message: 'City and country are required parameters' 
      });
    }

    const response = await sdk.getHotels(country, city, parseInt(page), 100);
    const data = (await response).data;
    
    console.log(`✅ Found ${data.length} hotels in ${city}, ${country}`);

    if (!data || data.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: `No hotels found in ${city}, ${country}. Try checking the spelling or try a nearby major city.` 
      });
    }

    // Get real images for all hotels
    const hotelsWithRealImages = await Promise.all(
      data.map(async (hotel) => {
        try {
          const hotelDetailResponse = await sdk.getHotelDetails(hotel.id);
          const hotelDetails = hotelDetailResponse.data;
          
          const realImages = hotelDetails.hotelImages || [];
          
          return {
            id: hotel.id,
            name: hotelDetails.name || hotel.name,
            address: hotelDetails.address || hotel.address,
            city: hotelDetails.city || hotel.city,
            country: hotelDetails.country || hotel.country,
            rating: hotelDetails.rating || hotel.rating || 4.0,
            images: realImages,
            amenities: hotelDetails.amenities || hotel.amenities || ['WiFi', 'Air Conditioning'],
            description: hotelDetails.description || hotel.description || `Hotel in ${city}, ${country}`,
            latitude: hotelDetails.latitude || hotel.latitude,
            longitude: hotelDetails.longitude || hotel.longitude
          };
        } catch (error) {
          console.log(`⚠️ Could not fetch details for hotel ${hotel.id}, using search images`);
          return {
            id: hotel.id,
            name: hotel.name,
            address: hotel.address,
            city: hotel.city,
            country: hotel.country,
            rating: hotel.rating || 4.0,
            images: hotel.images || [],
            amenities: hotel.amenities || ['WiFi', 'Air Conditioning'],
            description: hotel.description || `Hotel in ${city}, ${country}`,
            latitude: hotel.latitude,
            longitude: hotel.longitude
          };
        }
      })
    );

    res.json({ 
      success: true,
      hotels: hotelsWithRealImages,
      searchInfo: {
        city: city,
        country: country,
        totalHotels: hotelsWithRealImages.length,
        page: parseInt(page),
        hasMore: data.length === 100
      }
    });

  } catch (error) {
    console.error("❌ Error searching for hotels:", error);
    
    if (error.message.includes('fetch failed') || error.message.includes('EAI_AGAIN') || error.message.includes('getaddrinfo')) {
      return res.status(503).json({ 
        success: false,
        message: 'Network connection error. Cannot reach hotel search service.',
        error: 'Network connectivity issue'
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: 'Hotel search service is currently unavailable. Please try again later.' 
    });
  }
});

// GET COMPLETE HOTEL DETAILS
app.get("/api/hotel-search/hotel-full-details", async (req, res) => {
  console.log("🏨 Hotel full details endpoint hit");
  const { hotelId, environment } = req.query;
  
  const apiKey = environment === "sandbox" ? sandbox_apiKey : prod_apiKey;
  const sdk = liteApi(apiKey);

  try {
    const hotelResponse = await sdk.getHotelDetails(hotelId);
    const hotelInfo = hotelResponse.data;

    res.json({
      success: true,
      hotel: hotelInfo
    });

  } catch (error) {
    console.error("❌ Error fetching hotel details:", error);
    res.status(500).json({ 
      success: false,
      message: 'Could not fetch hotel details. Please try again.' 
    });
  }
});

// GET HOTEL RATES
app.get("/api/hotel-search/hotel-rates", async (req, res) => {
  console.log("💰 Hotel rates endpoint hit");
  const { hotelId, checkin, checkout, adults, environment } = req.query;
  
  const apiKey = environment === "sandbox" ? sandbox_apiKey : prod_apiKey;
  const sdk = liteApi(apiKey);

  try {
    const ratesResponse = await sdk.getFullRates({
      hotelIds: [hotelId],
      occupancies: [{ adults: parseInt(adults, 10) }],
      currency: "USD",
      guestNationality: "US",
      checkin: checkin,
      checkout: checkout,
    });

    const rates = ratesResponse.data;
    console.log(`💰 Found ${rates.length} rate plans for hotel ${hotelId}`);

    res.json({
      success: true,
      rates: rates
    });

  } catch (error) {
    console.error("❌ Error fetching hotel rates:", error);
    res.status(500).json({ 
      success: false,
      message: 'Could not fetch hotel rates. Please try different dates or check availability.' 
    });
  }
});

// PREBOOK AND BOOKING ENDPOINTS (include your existing prebook and book endpoints here)
app.post("/api/hotel-search/prebook", async (req, res) => {
  // Your existing prebook code
});

app.get("/api/hotel-search/book", (req, res) => {
  // Your existing book code
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🏨 Hotel Search Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
});