// Format address from components
const formatAddress = (address) => {
  if (!address) return 'Address not available';
  
  const parts = [
    address.street,
    address.housenumber,
    address.city,
    address.postcode,
    address.country
  ].filter(Boolean);
  
  return parts.join(', ') || 'Address not available';
};

// Generate estimated price based on hotel stars
const generateEstimatedPrice = (stars) => {
  if (!stars) return 'Price not available';
  
  const basePrices = {
    1: 30,
    2: 60, 
    3: 100,
    4: 160,
    5: 250
  };
  
  const basePrice = basePrices[stars] || 80;
  const variation = Math.random() * 40 - 20; // ±20 variation
  return `$${Math.round(basePrice + variation)}`;
};

module.exports = { formatAddress, generateEstimatedPrice };