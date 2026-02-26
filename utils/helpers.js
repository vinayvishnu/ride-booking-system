// Error response helper
const errorResponse = (res, statusCode, message, errors = null) => {
  const response = {
    success: false,
    message
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

// Success response helper
const successResponse = (res, statusCode, message, data = null) => {
  const response = {
    success: true,
    message
  };

  if (data) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance; // Returns distance in km
};

const toRad = (degrees) => {
  return degrees * (Math.PI / 180);
};

// Calculate fare based on distance and vehicle type
const calculateFare = (distance, vehicleType) => {
  const fareRates = {
    bike: { base: 20, perKm: 8 },
    auto: { base: 30, perKm: 12 },
    car: { base: 50, perKm: 15 },
    suv: { base: 80, perKm: 20 }
  };

  const rate = fareRates[vehicleType] || fareRates.car;
  const baseFare = rate.base;
  const distanceFare = distance * rate.perKm;
  const totalFare = baseFare + distanceFare;

  return {
    baseFare,
    distanceFare: Math.round(distanceFare),
    totalFare: Math.round(totalFare)
  };
};

// Estimate duration based on distance (assuming average speed of 30 km/h)
const estimateDuration = (distance) => {
  const averageSpeed = 30; // km/h
  const durationInHours = distance / averageSpeed;
  const durationInMinutes = Math.round(durationInHours * 60);
  return durationInMinutes;
};

module.exports = {
  errorResponse,
  successResponse,
  calculateDistance,
  calculateFare,
  estimateDuration
};
