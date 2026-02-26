// Configuration
const API_URL = 'http://localhost:5000/api';
let socket = null;
let currentUser = null;
let currentRide = null;
let token = localStorage.getItem('token');
let riderMap = null;
let driverMap = null;
let bookingMap = null;
let driverMarker = null;
let riderMarker = null;
let userLocationMarker = null;
let chatMessages = [];
let selectedRating = 0;
let locationMode = 'pickup';
let pickupPickedFromMap = false;
let dropoffPickedFromMap = false;
let availableDriversList = [];
let userCurrentLocation = null;

const LOCATION_CATALOG = {
  Bengaluru: [
    { name: 'MG Road', address: 'MG Road, Bengaluru', coordinates: [77.5946, 12.9716] },
    { name: 'Koramangala', address: 'Koramangala, Bengaluru', coordinates: [77.6246, 12.9279] },
    { name: 'Indiranagar', address: 'Indiranagar, Bengaluru', coordinates: [77.6408, 12.9784] },
    { name: 'Whitefield', address: 'Whitefield, Bengaluru', coordinates: [77.7403, 12.9698] },
    { name: 'Electronic City', address: 'Electronic City, Bengaluru', coordinates: [77.6722, 12.8399] }
  ],
  Mumbai: [
    { name: 'Dadar', address: 'Dadar, Mumbai', coordinates: [72.8479, 19.0176] },
    { name: 'Bandra', address: 'Bandra, Mumbai', coordinates: [72.8295, 19.0596] },
    { name: 'Marine Drive', address: 'Marine Drive, Mumbai', coordinates: [72.8245, 18.9676] },
    { name: 'Andheri', address: 'Andheri, Mumbai', coordinates: [72.8691, 19.1136] },
    { name: 'Powai', address: 'Powai, Mumbai', coordinates: [72.9044, 19.1071] }
  ],
  Delhi: [
    { name: 'Connaught Place', address: 'Connaught Place, Delhi', coordinates: [77.2053, 28.6328] },
    { name: 'India Gate', address: 'India Gate, Delhi', coordinates: [77.2295, 28.6139] },
    { name: 'Khan Market', address: 'Khan Market, Delhi', coordinates: [77.2152, 28.5684] },
    { name: 'Lajpat Nagar', address: 'Lajpat Nagar, Delhi', coordinates: [77.2253, 28.5644] },
    { name: 'Noida City Centre', address: 'Noida City Centre, Delhi', coordinates: [77.3572, 28.5921] }
  ],
  Chennai: [
    { name: 'T Nagar', address: 'T Nagar, Chennai', coordinates: [80.2340, 13.0418] },
    { name: 'Anna Nagar', address: 'Anna Nagar, Chennai', coordinates: [80.2120, 13.0878] },
    { name: 'Adyar', address: 'Adyar, Chennai', coordinates: [80.2573, 13.0067] },
    { name: 'Velachery', address: 'Velachery, Chennai', coordinates: [80.2187, 12.9750] },
    { name: 'Guindy', address: 'Guindy, Chennai', coordinates: [80.2150, 13.0107] }
  ],
  Hyderabad: [
    { name: 'Hitech City', address: 'Hitech City, Hyderabad', coordinates: [78.3772, 17.4445] },
    { name: 'Gachibowli', address: 'Gachibowli, Hyderabad', coordinates: [78.3489, 17.4401] },
    { name: 'Banjara Hills', address: 'Banjara Hills, Hyderabad', coordinates: [78.4484, 17.4123] },
    { name: 'Secunderabad', address: 'Secunderabad, Hyderabad', coordinates: [78.4977, 17.4399] },
    { name: 'Kukatpally', address: 'Kukatpally, Hyderabad', coordinates: [78.4138, 17.4849] }
  ],
  Kolkata: [
    { name: 'Park Street', address: 'Park Street, Kolkata', coordinates: [88.3639, 22.5431] },
    { name: 'Salt Lake', address: 'Salt Lake, Kolkata', coordinates: [88.4278, 22.5726] },
    { name: 'Ballyganj', address: 'Ballyganj, Kolkata', coordinates: [88.3695, 22.5250] },
    { name: 'Alipore', address: 'Alipore, Kolkata', coordinates: [88.3412, 22.5141] },
    { name: 'Howrah', address: 'Howrah, Kolkata', coordinates: [88.2626, 22.5958] }
  ],
  Pune: [
    { name: 'Koregaon Park', address: 'Koregaon Park, Pune', coordinates: [73.8675, 18.5320] },
    { name: 'Baner', address: 'Baner, Pune', coordinates: [73.7961, 18.5644] },
    { name: 'Kalyani Nagar', address: 'Kalyani Nagar, Pune', coordinates: [73.9094, 18.5531] },
    { name: 'Wakad', address: 'Wakad, Pune', coordinates: [73.8014, 18.5892] },
    { name: 'Hinjewadi', address: 'Hinjewadi, Pune', coordinates: [73.6993, 18.5922] }
  ],
  Jaipur: [
    { name: 'MI Road', address: 'MI Road, Jaipur', coordinates: [75.8217, 26.9124] },
    { name: 'C Scheme', address: 'C Scheme, Jaipur', coordinates: [75.8178, 26.9124] },
    { name: 'Bani Park', address: 'Bani Park, Jaipur', coordinates: [75.7721, 26.9391] },
    { name: 'Malviya Nagar', address: 'Malviya Nagar, Jaipur', coordinates: [75.7866, 26.8829] },
    { name: 'Vaishali Nagar', address: 'Vaishali Nagar, Jaipur', coordinates: [75.8711, 26.9405] }
  ],
  Lucknow: [
    { name: 'Hazratganj', address: 'Hazratganj, Lucknow', coordinates: [80.9359, 26.8467] },
    { name: 'Gomti Nagar', address: 'Gomti Nagar, Lucknow', coordinates: [80.9863, 26.8239] },
    { name: 'Indira Nagar', address: 'Indira Nagar, Lucknow', coordinates: [80.9950, 26.8479] },
    { name: 'Aminabad', address: 'Aminabad, Lucknow', coordinates: [80.9393, 26.8564] },
    { name: 'Alambagh', address: 'Alambagh, Lucknow', coordinates: [80.9247, 26.7872] }
  ],
  Ahmedabad: [
    { name: 'Navrangpura', address: 'Navrangpura, Ahmedabad', coordinates: [72.5314, 23.0331] },
    { name: 'Satellite', address: 'Satellite, Ahmedabad', coordinates: [72.5122, 23.1348] },
    { name: 'Thaltej', address: 'Thaltej, Ahmedabad', coordinates: [72.5497, 23.1152] },
    { name: 'Vastrapur', address: 'Vastrapur, Ahmedabad', coordinates: [72.5150, 23.0184] },
    { name: 'Ramdev Nagar', address: 'Ramdev Nagar, Ahmedabad', coordinates: [72.5391, 23.0627] }
  ],
  Chandigarh: [
    { name: 'Sector 17', address: 'Sector 17, Chandigarh', coordinates: [76.7855, 30.7333] },
    { name: 'Sector 35', address: 'Sector 35, Chandigarh', coordinates: [76.8017, 30.7560] },
    { name: 'Sector 43', address: 'Sector 43, Chandigarh', coordinates: [76.8136, 30.7803] },
    { name: 'Elante Mall', address: 'Elante Mall, Chandigarh', coordinates: [76.8167, 30.7476] },
    { name: 'Sector 22', address: 'Sector 22, Chandigarh', coordinates: [76.7704, 30.7542] }
  ],
  Kochi: [
    { name: 'Fort Kochi', address: 'Fort Kochi, Kochi', coordinates: [76.2673, 9.9673] },
    { name: 'Ernakulathappan', address: 'Ernakulathappan, Kochi', coordinates: [76.2769, 9.9693] },
    { name: 'Panampilly Nagar', address: 'Panampilly Nagar, Kochi', coordinates: [76.2551, 9.9820] },
    { name: 'Infopark', address: 'Infopark, Kochi', coordinates: [76.2841, 9.9991] },
    { name: 'Kakkanad', address: 'Kakkanad, Kochi', coordinates: [76.3341, 10.0344] }
  ],
  Goa: [
    { name: 'Panjim', address: 'Panjim, Goa', coordinates: [73.8278, 15.4909] },
    { name: 'Margao', address: 'Margao, Goa', coordinates: [73.9548, 15.2993] },
    { name: 'Calangute', address: 'Calangute, Goa', coordinates: [73.7597, 15.5404] },
    { name: 'Baga', address: 'Baga, Goa', coordinates: [73.7442, 15.5511] },
    { name: 'North Goa', address: 'North Goa, Goa', coordinates: [73.8286, 15.4833] }
  ],
  Surat: [
    { name: 'Kamrej', address: 'Kamrej, Surat', coordinates: [72.8114, 21.1703] },
    { name: 'Urvashi', address: 'Urvashi, Surat', coordinates: [72.8331, 21.1458] },
    { name: 'Athwa', address: 'Athwa, Surat', coordinates: [72.8289, 21.1706] },
    { name: 'Katargam', address: 'Katargam, Surat', coordinates: [72.9197, 21.1747] },
    { name: 'Vapi', address: 'Vapi, Surat', coordinates: [72.7972, 21.6589] }
  ],
  Visakhapatnam: [
    { name: 'Vizag Downtown', address: 'Vizag Downtown, Visakhapatnam', coordinates: [83.3186, 17.6870] },
    { name: 'Madhuravada', address: 'Madhuravada, Visakhapatnam', coordinates: [83.2789, 17.7854] },
    { name: 'Siripuram', address: 'Siripuram, Visakhapatnam', coordinates: [83.2853, 17.7097] },
    { name: 'Dwaraka Nagar', address: 'Dwaraka Nagar, Visakhapatnam', coordinates: [83.3256, 17.6839] },
    { name: 'Gajuwaka', address: 'Gajuwaka, Visakhapatnam', coordinates: [83.3825, 17.6920] }
  ],
  Mysuru: [
    { name: 'VV Mohalla', address: 'VV Mohalla, Mysuru', coordinates: [76.6370, 12.3139] },
    { name: 'Kuvempunagar', address: 'Kuvempunagar, Mysuru', coordinates: [76.6144, 12.2923] },
    { name: 'Nazarbad', address: 'Nazarbad, Mysuru', coordinates: [76.6448, 12.3035] },
    { name: 'Saraswathipuram', address: 'Saraswathipuram, Mysuru', coordinates: [76.6407, 12.2976] },
    { name: 'Vijayanagar', address: 'Vijayanagar, Mysuru', coordinates: [76.5880, 12.3077] }
  ],
  Indore: [
    { name: 'Vijay Nagar', address: 'Vijay Nagar, Indore', coordinates: [75.8770, 22.7196] },
    { name: 'Rajwada', address: 'Rajwada, Indore', coordinates: [75.8550, 22.7150] },
    { name: 'MR 10 Road', address: 'MR 10 Road, Indore', coordinates: [75.8945, 22.7260] },
    { name: 'Palasia', address: 'Palasia, Indore', coordinates: [75.8667, 22.7391] },
    { name: 'Hukumchand', address: 'Hukumchand, Indore', coordinates: [75.8469, 22.7252] }
  ],
  Bhopal: [
    { name: 'MP Nagar', address: 'MP Nagar, Bhopal', coordinates: [77.4126, 23.1815] },
    { name: 'Arera Colony', address: 'Arera Colony, Bhopal', coordinates: [77.4396, 23.1707] },
    { name: 'Zone 1', address: 'Zone 1, Bhopal', coordinates: [77.4167, 23.1667] },
    { name: 'Habibganj', address: 'Habibganj, Bhopal', coordinates: [77.4301, 23.1851] },
    { name: 'Bittan Market', address: 'Bittan Market, Bhopal', coordinates: [77.4093, 23.1762] }
  ],
  Coimbatore: [
    { name: 'RS Puram', address: 'RS Puram, Coimbatore', coordinates: [76.9754, 11.0080] },
    { name: 'Saibaba Colony', address: 'Saibaba Colony, Coimbatore', coordinates: [76.9524, 11.0051] },
    { name: 'Goundampalayam', address: 'Goundampalayam, Coimbatore', coordinates: [76.9644, 11.0281] },
    { name: 'Indiranagar', address: 'Indiranagar, Coimbatore', coordinates: [76.9804, 11.0324] },
    { name: 'Peelamedu', address: 'Peelamedu, Coimbatore', coordinates: [76.9447, 11.0365] }
  ]
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  if (token) {
    loadUser();
  } else {
    showSection('auth-section');
  }
  setupEventListeners();

  // --- Custom: Simple Map & Booking for Demo ---
  const mapContainer = document.getElementById('map');
  if (mapContainer) {
    let map, userMarker, routeLine;
    let userCoords = null;
    // Initialize map
    map = L.map(mapContainer).setView([22.9734, 78.6569], 5); // Center of India
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Detect user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(function(position) {
        userCoords = [position.coords.latitude, position.coords.longitude];
        if (userMarker) map.removeLayer(userMarker);
        userMarker = L.marker(userCoords, {icon: L.icon({iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',iconSize: [25, 41],iconAnchor: [12, 41],popupAnchor: [1, -34],shadowSize: [41, 41]})}).addTo(map).bindPopup('Your Location').openPopup();
        map.setView(userCoords, 12);
      }, function() {
        // fallback: do nothing
      });
    }

    // Listen for city selection
    const cityDropdown = document.getElementById('city-dropdown');
    cityDropdown && cityDropdown.addEventListener('change', function() {
      const city = cityDropdown.value;
      if (!city) return;
      // City center coordinates (first location in LOCATION_CATALOG)
      const cityData = LOCATION_CATALOG[city];
      if (!cityData || cityData.length === 0) return;
      const cityLoc = cityData[0].coordinates;
      const cityLatLng = [cityLoc[1], cityLoc[0]];
      // Remove previous route
      if (routeLine) map.removeLayer(routeLine);
      // Draw route if user location is known
      if (userCoords) {
        routeLine = L.polyline([userCoords, cityLatLng], {color: 'green', weight: 5}).addTo(map);
        map.fitBounds([userCoords, cityLatLng], {padding: [50, 50]});
      } else {
        map.setView(cityLatLng, 12);
      }
      // Add marker for city
      L.marker(cityLatLng, {icon: L.icon({iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',iconSize: [25, 41],iconAnchor: [12, 41],popupAnchor: [1, -34],shadowSize: [41, 41]})}).addTo(map).bindPopup(city + ' (Destination)').openPopup();
    });

    // Book Vehicle button
    const bookBtn = document.getElementById('book-vehicle-btn');
    bookBtn && bookBtn.addEventListener('click', function() {
      const city = cityDropdown.value;
      if (!city) { alert('Please select a destination city.'); return; }
      if (!userCoords) { alert('User location not detected.'); return; }
      // Simulate booking a ride using the backend booking logic
      if (typeof handleBookRideWithDriverSearch === 'function') {
        handleBookRideWithDriverSearch();
      } else {
        alert('Vehicle booked from your location to ' + city + '!');
      }
    });
  }
});

// Setup Event Listeners
function setupEventListeners() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const tabName = e.target.dataset.tab;
      switchTab(tabName);
    });
  });

  // Auth forms
  document.getElementById('login-form').addEventListener('submit', handleLogin);
  document.getElementById('register-form').addEventListener('submit', handleRegister);
  document.getElementById('logout-btn').addEventListener('click', handleLogout);

  // Role selection
  document.querySelectorAll('input[name="role"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const driverFields = document.getElementById('driver-fields');
      driverFields.classList.toggle('hidden', e.target.value !== 'driver');
    });
  });

  // Rider actions
  document.getElementById('book-ride-btn')?.addEventListener('click', handleBookRideWithDriverSearch);
  document.getElementById('cancel-ride-btn')?.addEventListener('click', () => handleCancelRide(currentRide._id));

  const citySelect = document.getElementById('ride-city');
  if (citySelect) {
    citySelect.addEventListener('change', handleCityChange);
    handleCityChange({ target: citySelect });
  }

  document.getElementById('pickup-address')?.addEventListener('input', () => handleLocationInput('pickup'));
  document.getElementById('dropoff-address')?.addEventListener('input', () => handleLocationInput('dropoff'));

  // Driver actions
  document.getElementById('driver-status-toggle')?.addEventListener('change', handleDriverStatusToggle);
  document.getElementById('update-location-btn')?.addEventListener('click', handleUpdateLocation);
  document.getElementById('refresh-rides-btn')?.addEventListener('click', loadAvailableRides);
  document.getElementById('driver-arrived-btn')?.addEventListener('click', () => updateRideStatus('arrived'));
  document.getElementById('driver-start-btn')?.addEventListener('click', () => updateRideStatus('started'));
  document.getElementById('driver-complete-btn')?.addEventListener('click', () => updateRideStatus('completed'));
  document.getElementById('driver-cancel-btn')?.addEventListener('click', () => handleCancelRide(currentRide._id));
}

// Auth Functions
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.success) {
      token = data.data.token;
      localStorage.setItem('token', token);
      currentUser = data.data;
      showNotification('Login successful!', 'success');
      initializeApp();
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Login failed: ' + error.message, 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  
  const name = document.getElementById('register-name').value;
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;
  const phone = document.getElementById('register-phone').value;
  const role = document.querySelector('input[name="role"]:checked').value;

  const userData = { name, email, password, phone, role };

  if (role === 'driver') {
    userData.vehicleInfo = {
      vehicleType: document.getElementById('vehicle-type').value,
      vehicleNumber: document.getElementById('vehicle-number').value,
      vehicleModel: document.getElementById('vehicle-model').value,
      vehicleColor: document.getElementById('vehicle-color').value
    };
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (data.success) {
      token = data.data.token;
      localStorage.setItem('token', token);
      currentUser = data.data;
      showNotification('Registration successful!', 'success');
      initializeApp();
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Registration failed: ' + error.message, 'error');
  }
}

function handleLogout() {
  localStorage.removeItem('token');
  token = null;
  currentUser = null;
  if (socket) {
    socket.disconnect();
  }
  location.reload();
}

async function loadUser() {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (data.success) {
      currentUser = data.data;
      initializeApp();
    } else {
      handleLogout();
    }
  } catch (error) {
    handleLogout();
  }
}

// Initialize App
function initializeApp() {
  document.getElementById('user-name').textContent = currentUser.name;
  document.getElementById('user-role').textContent = currentUser.role;
  document.getElementById('user-info').classList.remove('hidden');
  
  if (currentUser.role === 'rider') {
    showSection('rider-dashboard');
    loadRiderRides();
  } else {
    showSection('driver-dashboard');
    loadDriverRides();
  }

  initializeSocket();
}

// Socket Functions
function initializeSocket() {
  socket = io('http://localhost:5000', {
    auth: { token }
  });

  socket.on('connect', () => {
    console.log('Connected to WebSocket server');
    showNotification('Connected to real-time server', 'success');
  });

  socket.on('disconnect', () => {
    console.log('Disconnected from WebSocket server');
    showNotification('Disconnected from server', 'error');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
    showNotification(error.message, 'error');
  });

  // Listen for ride updates
  socket.on('new-ride-request', (ride) => {
    if (currentUser.role === 'driver') {
      showNotification(`New ride request nearby!`, 'info');
      loadAvailableRides();
    }
  });

  socket.on('ride-accepted-' + (currentRide?._id || ''), (ride) => {
    currentRide = ride;
    showNotification('Driver accepted your ride!', 'success');
    displayCurrentRide(ride);
  });

  socket.on('ride-status-' + (currentRide?._id || ''), (ride) => {
    currentRide = ride;
    showNotification(`Ride status: ${ride.status}`, 'info');
    
    if (ride.status === 'completed' && currentUser.role === 'rider') {
      // Show feedback form for riders
      document.getElementById('current-ride').classList.add('hidden');
      document.getElementById('feedback-section').classList.remove('hidden');
      document.getElementById('feedback-form').addEventListener('submit', submitFeedback);
    } else {
      displayCurrentRide(ride);
    }
  });

  socket.on('ride-cancelled-' + (currentRide?._id || ''), (ride) => {
    showNotification('Ride was cancelled', 'error');
    currentRide = null;
    hideCurrentRide();
    if (currentUser.role === 'rider') {
      loadRiderRides();
    } else {
      loadDriverRides();
    }
  });

  // Chat message listener
  socket.on('chat-message', (message) => {
    if (currentRide && message.rideId === currentRide._id) {
      chatMessages.push(message);
      displayChatMessage(message, message.sender === currentUser._id);
    }
  });

  // Rider-specific notifications
  socket.on('rider-notification-' + currentUser._id, (notification) => {
    showNotification(notification.type, 'info');
    if (notification.ride) {
      currentRide = notification.ride;
      displayCurrentRide(notification.ride);
    }
  });

  // Nearby drivers search results
  socket.on('nearby-drivers-available', (drivers) => {
    availableDriversList = drivers;
    displayAvailableDrivers(drivers);
  });

  // Update available drivers in real-time
  socket.on('driver-location-update', (driverUpdate) => {
    const driverIndex = availableDriversList.findIndex(d => d._id === driverUpdate.driverId);
    if (driverIndex !== -1) {
      availableDriversList[driverIndex].location = driverUpdate.location;
      displayAvailableDrivers(availableDriversList);
    }
  });

  // Driver location updates
  if (currentUser.role === 'driver') {
    startLocationUpdates();
  }
}

function startLocationUpdates() {
  setInterval(() => {
    const lat = parseFloat(document.getElementById('driver-lat').value);
    const lng = parseFloat(document.getElementById('driver-lng').value);
    
    if (socket && socket.connected) {
      socket.emit('driver-location-update', {
        latitude: lat,
        longitude: lng
      });
    }
  }, 5000); // Update every 5 seconds
}

// Rider Functions
async function handleBookRide() {
  const city = document.getElementById('ride-city').value;
  const pickupAddress = document.getElementById('pickup-address').value;
  const dropoffAddress = document.getElementById('dropoff-address').value;
  
  const vehicleType = document.getElementById('ride-vehicle-type').value;

  if (!city) {
    showNotification('Please select a city', 'error');
    return;
  }

  if (!pickupAddress || !dropoffAddress) {
    showNotification('Please enter both pickup and dropoff addresses', 'error');
    return;
  }

  const pickupLocation = getLocationByAddress(city, pickupAddress);
  const dropoffLocation = getLocationByAddress(city, dropoffAddress);

  if (!pickupLocation || !dropoffLocation) {
    showNotification('Please select pickup and dropoff locations from the list', 'error');
    return;
  }

  const rideData = {
    pickupLocation: {
      address: pickupLocation.address,
      coordinates: pickupLocation.coordinates
    },
    dropoffLocation: {
      address: dropoffLocation.address,
      coordinates: dropoffLocation.coordinates
    },
    vehicleType
  };

  try {
    const response = await fetch(`${API_URL}/rides`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(rideData)
    });

    const data = await response.json();

    if (data.success) {
      currentRide = data.data;
      showNotification('Ride booked! Searching for drivers...', 'success');
      displayCurrentRide(data.data);
      socket.emit('join-ride', data.data._id);
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Failed to book ride: ' + error.message, 'error');
  }
}

async function loadRiderRides() {
  try {
    const response = await fetch(`${API_URL}/rides`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (data.success) {
      displayRiderRides(data.data);
      
      // Check for active ride
      const activeRide = data.data.find(r => ['searching', 'accepted', 'arrived', 'started'].includes(r.status));
      if (activeRide) {
        currentRide = activeRide;
        displayCurrentRide(activeRide);
        socket.emit('join-ride', activeRide._id);
      }
    }
  } catch (error) {
    console.error('Failed to load rides:', error);
  }
}

function displayCurrentRide(ride) {
  const currentRideDiv = document.getElementById('current-ride');
  const rideDetailsDiv = document.getElementById('ride-details');
  
  currentRideDiv.classList.remove('hidden');
  rideDetailsDiv.innerHTML = formatRideCard(ride);
  
  // Initialize map and chat
  setTimeout(() => {
    if (!riderMap) {
      initRiderMap();
    }
    updateMapMarkers(ride);
    chatMessages = [];
    document.getElementById('rider-chat-messages').innerHTML = '';
  }, 100);
}

function hideCurrentRide() {
  document.getElementById('current-ride').classList.add('hidden');
}

function displayRiderRides(rides) {
  const ridesList = document.getElementById('rider-rides-list');
  // Filter out cancelled rides
  const activeRides = rides.filter(ride => ride.status !== 'cancelled');
  if (activeRides.length === 0) {
    ridesList.innerHTML = '<p>No rides yet</p>';
    return;
  }
  ridesList.innerHTML = activeRides.map(ride => formatRideCard(ride)).join('');
}

// Driver Functions
async function handleDriverStatusToggle(e) {
  const status = e.target.checked ? 'available' : 'offline';
  const statusText = document.getElementById('driver-status-text');

  try {
    const response = await fetch(`${API_URL}/auth/driver/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await response.json();

    if (data.success) {
      statusText.textContent = status === 'available' ? 'Online' : 'Offline';
      showNotification(`You are now ${status}`, 'success');
      
      if (status === 'available') {
        socket.emit('driver-online');
        loadAvailableRides();
      } else {
        socket.emit('driver-offline');
      }
    } else {
      e.target.checked = !e.target.checked;
      showNotification(data.message, 'error');
    }
  } catch (error) {
    e.target.checked = !e.target.checked;
    showNotification('Failed to update status', 'error');
  }
}

function handleUpdateLocation() {
  const lat = parseFloat(document.getElementById('driver-lat').value);
  const lng = parseFloat(document.getElementById('driver-lng').value);
  
  if (socket && socket.connected) {
    socket.emit('driver-location-update', {
      latitude: lat,
      longitude: lng
    });
    showNotification('Location updated', 'success');
  }
}

async function loadAvailableRides() {
  const lat = parseFloat(document.getElementById('driver-lat').value);
  const lng = parseFloat(document.getElementById('driver-lng').value);

  try {
    const response = await fetch(`${API_URL}/rides/available?latitude=${lat}&longitude=${lng}&maxDistance=10`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (data.success) {
      displayAvailableRides(data.data);
    }
  } catch (error) {
    console.error('Failed to load available rides:', error);
  }
}

function displayAvailableRides(rides) {
  const ridesList = document.getElementById('available-rides-list');
  
  if (rides.length === 0) {
    ridesList.innerHTML = '<p>No available rides nearby</p>';
    return;
  }

  ridesList.innerHTML = rides.map(ride => `
    <div class="ride-card">
      ${formatRideCard(ride)}
      <button class="btn btn-primary" onclick="acceptRide('${ride._id}')">Accept Ride</button>
    </div>
  `).join('');
}

async function acceptRide(rideId) {
  try {
    const response = await fetch(`${API_URL}/rides/${rideId}/accept`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (data.success) {
      currentRide = data.data;
      showNotification('Ride accepted!', 'success');
      displayDriverCurrentRide(data.data);
      socket.emit('join-ride', data.data._id);
      document.getElementById('available-rides-list').innerHTML = '';
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Failed to accept ride', 'error');
  }
}

async function updateRideStatus(status) {
  if (!currentRide) return;

  try {
    const response = await fetch(`${API_URL}/rides/${currentRide._id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await response.json();

    if (data.success) {
      currentRide = data.data;
      showNotification(`Ride ${status}!`, 'success');
      
      if (status === 'completed') {
        currentRide = null;
        document.getElementById('driver-current-ride').classList.add('hidden');
        loadDriverRides();
      } else {
        displayDriverCurrentRide(data.data);
      }
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Failed to update ride status', 'error');
  }
}

async function loadDriverRides() {
  try {
    const response = await fetch(`${API_URL}/rides`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await response.json();

    if (data.success) {
      displayDriverRides(data.data);
      
      // Check for active ride
      const activeRide = data.data.find(r => ['accepted', 'arrived', 'started'].includes(r.status));
      if (activeRide) {
        currentRide = activeRide;
        displayDriverCurrentRide(activeRide);
        socket.emit('join-ride', activeRide._id);
      }
    }
  } catch (error) {
    console.error('Failed to load rides:', error);
  }
}

function displayDriverCurrentRide(ride) {
  const currentRideDiv = document.getElementById('driver-current-ride');
  const rideDetailsDiv = document.getElementById('driver-ride-details');
  
  currentRideDiv.classList.remove('hidden');
  rideDetailsDiv.innerHTML = formatRideCard(ride);
  
  // Initialize map and chat
  setTimeout(() => {
    if (!driverMap) {
      initDriverMap();
    }
    updateMapMarkers(ride);
    chatMessages = [];
    document.getElementById('driver-chat-messages').innerHTML = '';
  }, 100);
  
  // Show/hide action buttons based on status
  document.getElementById('driver-arrived-btn').style.display = ride.status === 'accepted' ? 'block' : 'none';
  document.getElementById('driver-start-btn').style.display = ride.status === 'arrived' ? 'block' : 'none';
  document.getElementById('driver-complete-btn').style.display = ride.status === 'started' ? 'block' : 'none';
  // Show guiding message
  const guide = document.getElementById('driver-action-guide');
  if (guide) {
    if (ride.status === 'accepted') {
      guide.textContent = 'Mark as arrived when you reach the pickup location.';
    } else if (ride.status === 'arrived') {
      guide.textContent = 'Start the ride after the customer boards.';
    } else if (ride.status === 'started') {
      guide.textContent = 'Complete the ride when you reach the destination.';
    } else {
      guide.textContent = '';
    }
  }
}

function displayDriverRides(rides) {
  const ridesList = document.getElementById('driver-rides-list');
  
  if (rides.length === 0) {
    ridesList.innerHTML = '<p>No rides yet</p>';
    return;
  }

  ridesList.innerHTML = rides.map(ride => formatRideCard(ride)).join('');
}

// Cancel Ride
async function handleCancelRide(rideId) {
  const reason = prompt('Please provide a reason for cancellation:');
  
  if (!reason) return;

  try {
    const response = await fetch(`${API_URL}/rides/${rideId}/cancel`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ reason })
    });

    const data = await response.json();

    if (data.success) {
      currentRide = null;
      showNotification('Ride cancelled', 'success');
      hideCurrentRide();
      
      if (currentUser.role === 'rider') {
        loadRiderRides();
      } else {
        document.getElementById('driver-current-ride').classList.add('hidden');
        loadDriverRides();
      }
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Failed to cancel ride', 'error');
  }
}

// Utility Functions
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
  document.getElementById(`${tabName}-tab`).classList.add('active');
}

function showSection(sectionId) {
  document.querySelectorAll('.section').forEach(section => {
    section.classList.add('hidden');
  });
  document.getElementById(sectionId).classList.remove('hidden');
}

function formatRideCard(ride) {
  return `
    <h4>Ride #${ride._id.slice(-6)} <span class="status-badge status-${ride.status}">${ride.status.toUpperCase()}</span></h4>
    <p><strong>From:</strong> ${ride.pickupLocation.address}</p>
    <p><strong>To:</strong> ${ride.dropoffLocation.address}</p>
    <p><strong>Vehicle:</strong> ${ride.vehicleType.toUpperCase()}</p>
    <p><strong>Distance:</strong> ${ride.distance} km</p>
    <p><strong>Fare:</strong> ₹${ride.fare.totalFare}</p>
    ${ride.rider ? `<p><strong>Rider:</strong> ${ride.rider.name} (⭐ ${ride.rider.rating})</p>` : ''}
    ${ride.driver ? `<p><strong>Driver:</strong> ${ride.driver.name} (⭐ ${ride.driver.rating})</p>` : ''}
    ${ride.driver?.vehicleInfo ? `<p><strong>Vehicle:</strong> ${ride.driver.vehicleInfo.vehicleModel} (${ride.driver.vehicleInfo.vehicleColor})</p>` : ''}
    <p><strong>Created:</strong> ${new Date(ride.createdAt).toLocaleString()}</p>
  `;
}

function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
  
  document.getElementById('notifications').appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 5000);
}

function normalizeAddress(value) {
  return (value || '').trim().toLowerCase();
}

function getCityLocations(city) {
  return LOCATION_CATALOG[city] || [];
}

function populateLocationDatalists(city) {
  const pickupList = document.getElementById('pickup-options');
  const dropoffList = document.getElementById('dropoff-options');
  const locations = getCityLocations(city);
  const options = locations.map(location => `<option value="${location.address}"></option>`).join('');
  pickupList.innerHTML = options;
  dropoffList.innerHTML = options;
}

function setCoordinates(prefix, location) {
  const latInput = document.getElementById(`${prefix}-lat`);
  const lngInput = document.getElementById(`${prefix}-lng`);

  if (!location) {
    latInput.value = '';
    lngInput.value = '';
    return;
  }

  lngInput.value = location.coordinates[0];
  latInput.value = location.coordinates[1];
}

function getLocationByAddress(city, address) {
  const normalized = normalizeAddress(address);
  if (!normalized) {
    return null;
  }

  return getCityLocations(city).find(location => {
    const addressNormalized = normalizeAddress(location.address);
    const nameNormalized = normalizeAddress(location.name);
    return addressNormalized === normalized || nameNormalized === normalized;
  }) || null;
}

function handleCityChange(e) {
  const city = e.target.value;
  const pickupInput = document.getElementById('pickup-address');
  const dropoffInput = document.getElementById('dropoff-address');
  const locationSelector = document.getElementById('location-selector');
  const isActive = Boolean(city);

  populateLocationDatalists(city);
  pickupInput.disabled = !isActive;
  dropoffInput.disabled = !isActive;
  
  if (isActive) {
    locationSelector.style.display = 'block';
    // Initialize booking map after DOM is ready
    setTimeout(() => {
      initBookingMap(city);
    }, 100);
  } else {
    locationSelector.style.display = 'none';
  }
  
  pickupInput.value = '';
  dropoffInput.value = '';
  setCoordinates('pickup', null);
  setCoordinates('dropoff', null);
  pickupPickedFromMap = false;
  dropoffPickedFromMap = false;
}

function handleLocationInput(prefix) {
  const city = document.getElementById('ride-city').value;
  if (!city) {
    return;
  }

  const address = document.getElementById(`${prefix}-address`).value;
  const location = getLocationByAddress(city, address);
  setCoordinates(prefix, location);
}

// PASSWORD TOGGLE
function togglePassword(fieldId) {
  const field = document.getElementById(fieldId);
  const button = event.target;
  
  if (field.type === 'password') {
    field.type = 'text';
    button.textContent = 'Hide';
  } else {
    field.type = 'password';
    button.textContent = 'Show';
  }
}

// MAP FUNCTIONS
function initMaps() {
  if (currentUser.role === 'rider') {
    initRiderMap();
  } else if (currentUser.role === 'driver') {
    initDriverMap();
  }
}

function initRiderMap() {
  if (riderMap) return;
  
  const mapContainer = document.getElementById('rider-map');
  if (!mapContainer || mapContainer.offsetHeight === 0) return;
  
  const pickupLat = parseFloat(document.getElementById('pickup-lat').value) || 12.9716;
  const pickupLng = parseFloat(document.getElementById('pickup-lng').value) || 77.5946;
  
  riderMap = L.map(mapContainer).setView([pickupLat, pickupLng], 13);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(riderMap);
  
  riderMarker = L.marker([pickupLat, pickupLng], {
    icon: L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    })
  }).addTo(riderMap).bindPopup('Your Pickup Location');
}

function initDriverMap() {
  if (driverMap) return;
  
  const mapContainer = document.getElementById('driver-map');
  if (!mapContainer || mapContainer.offsetHeight === 0) return;
  
  const driverLat = parseFloat(document.getElementById('driver-lat').value) || 12.9716;
  const driverLng = parseFloat(document.getElementById('driver-lng').value) || 77.5946;
  
  driverMap = L.map(mapContainer).setView([driverLat, driverLng], 13);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(driverMap);
  
  driverMarker = L.marker([driverLat, driverLng], {
    icon: L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    })
  }).addTo(driverMap).bindPopup('Your Current Location');
}

function updateMapMarkers(rideData) {
  if (currentUser.role === 'rider' && riderMap) {
    if (rideData.driver && rideData.driver.location) {
      if (driverMarker) {
        driverMarker.setLatLng([rideData.driver.location.coordinates[1], rideData.driver.location.coordinates[0]]);
      } else {
        driverMarker = L.marker([rideData.driver.location.coordinates[1], rideData.driver.location.coordinates[0]], {
          icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
          })
        }).addTo(riderMap).bindPopup('Driver Location');
      }
    }
  }
  
  if (currentUser.role === 'driver' && driverMap && rideData.pickupLocation) {
    const pickupLat = rideData.pickupLocation.coordinates[1];
    const pickupLng = rideData.pickupLocation.coordinates[0];
    
    if (!riderMarker) {
      riderMarker = L.marker([pickupLat, pickupLng], {
        icon: L.icon({
          iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41]
        })
      }).addTo(driverMap).bindPopup('Pickup Location');
    }
  }
}

// CHAT FUNCTIONS
function sendRiderMessage() {
  const input = document.getElementById('rider-chat-input');
  const message = input.value.trim();
  
  if (!message || !currentRide) return;
  
  const chatMessage = {
    rideId: currentRide._id,
    sender: currentUser._id,
    senderName: currentUser.name,
    text: message,
    timestamp: new Date()
  };
  
  chatMessages.push(chatMessage);
  displayChatMessage(chatMessage, true);
  
  if (socket) {
    socket.emit('chat-message', chatMessage);
  }
  
  input.value = '';
}

function sendDriverMessage() {
  const input = document.getElementById('driver-chat-input');
  const message = input.value.trim();
  
  if (!message || !currentRide) return;
  
  const chatMessage = {
    rideId: currentRide._id,
    sender: currentUser._id,
    senderName: currentUser.name,
    text: message,
    timestamp: new Date()
  };
  
  chatMessages.push(chatMessage);
  displayChatMessage(chatMessage, true);
  
  if (socket) {
    socket.emit('chat-message', chatMessage);
  }
  
  input.value = '';
}

function displayChatMessage(message, isOwn = false) {
  const containerSelector = currentUser.role === 'rider' ? '#rider-chat-messages' : '#driver-chat-messages';
  const container = document.querySelector(containerSelector);
  
  if (!container) return;
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `chat-message ${isOwn ? 'own' : 'other'}`;
  messageDiv.innerHTML = `
    <strong>${message.senderName}</strong>: ${message.text}
    <div class="chat-timestamp">${new Date(message.timestamp).toLocaleTimeString()}</div>
  `;
  
  container.appendChild(messageDiv);
  container.scrollTop = container.scrollHeight;
}

// FEEDBACK FUNCTIONS
function setRating(rating) {
  selectedRating = rating;
  document.getElementById('feedback-rating').value = rating;
  
  document.querySelectorAll('.star').forEach((star, index) => {
    if (index < rating) {
      star.classList.add('active');
    } else {
      star.classList.remove('active');
    }
  });
}

function submitFeedback(e) {
  e.preventDefault();
  
  const rating = selectedRating;
  const comments = document.getElementById('feedback-comments').value;
  
  if (rating === 0) {
    showNotification('Please select a rating', 'error');
    return;
  }
  
  // Send feedback to backend (optional)
  console.log('Feedback submitted:', { rating, comments, rideId: currentRide._id });
  
  showNotification('Thank you for your feedback!', 'success');
  skipFeedback();
}

function skipFeedback() {
  showSection(`${currentUser.role}-dashboard`);
  
  if (currentUser.role === 'rider') {
    loadRiderRides();
  } else {
    loadDriverRides();
  }
}

// BOOKING MAP FOR LOCATION SELECTION
function initBookingMap(city) {
  if (bookingMap) {
    bookingMap.remove();
    bookingMap = null;
  }
  
  const mapContainer = document.getElementById('booking-map');
  if (!mapContainer || mapContainer.offsetHeight === 0) return;
  
  const cityData = LOCATION_CATALOG[city];
  if (!cityData || cityData.length === 0) return;
  
  // Center on first location in city
  const centerLat = cityData[0].coordinates[1];
  const centerLng = cityData[0].coordinates[0];
  
  bookingMap = L.map(mapContainer).setView([centerLat, centerLng], 12);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(bookingMap);
  
  // Add markers for all locations in the city
  cityData.forEach(location => {
    const marker = L.marker([location.coordinates[1], location.coordinates[0]], {
      icon: L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      })
    }).addTo(bookingMap);
    
    marker.bindPopup(`<strong>${location.name}</strong><br>${location.address}`);
    
    // Click marker to select location
    marker.on('click', () => {
      selectLocationFromMap(location);
    });
  });
  
  // Allow clicking on map to select location
  bookingMap.on('click', (e) => {
    if (locationMode === 'pickup') {
      handleBookingMapClick(e.latlng, 'pickup', city);
    } else {
      handleBookingMapClick(e.latlng, 'dropoff', city);
    }
  });
}

function setLocationMode(mode) {
  locationMode = mode;
  document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  document.getElementById('location-mode-label').textContent = mode;
}

function handleBookingMapClick(latlng, mode, city) {
  const lat = latlng.lat;
  const lng = latlng.lng;
  
  // Find nearest location or use clicked coordinates
  const cityLocations = LOCATION_CATALOG[city];
  let nearestLocation = null;
  let minDistance = Infinity;
  
  cityLocations.forEach(loc => {
    const distance = Math.sqrt(
      Math.pow(lat - loc.coordinates[1], 2) + 
      Math.pow(lng - loc.coordinates[0], 2)
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearestLocation = loc;
    }
  });
  
  if (minDistance < 0.05) {
    // Close to a known location
    selectLocationFromMap(nearestLocation, mode);
  } else {
    // Use custom coordinates
    setCoordinates(mode, { coordinates: [lng, lat], address: `Custom Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`, name: 'Custom' });
    document.getElementById(`${mode}-address`).value = `Custom Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
  }
}

function selectLocationFromMap(location, mode = null) {
  if (!mode) mode = locationMode;
  
  setCoordinates(mode, location);
  document.getElementById(`${mode}-address`).value = location.address;
  
  if (mode === 'pickup') {
    pickupPickedFromMap = true;
  } else {
    dropoffPickedFromMap = true;
  }
  
  // Auto-switch to next mode
  if (mode === 'pickup' && !dropoffPickedFromMap) {
    setLocationMode('dropoff');
  }
}

// REAL-TIME DRIVER SEARCH
async function handleBookRideWithDriverSearch() {
  const city = document.getElementById('ride-city').value;
  const pickupAddress = document.getElementById('pickup-address').value;
  const dropoffAddress = document.getElementById('dropoff-address').value;
  
  const vehicleType = document.getElementById('ride-vehicle-type').value;

  if (!city) {
    showNotification('Please select a city', 'error');
    return;
  }

  if (!pickupAddress || !dropoffAddress) {
    showNotification('Please select both pickup and dropoff locations', 'error');
    return;
  }

  const pickupLocation = getLocationByAddress(city, pickupAddress);
  const dropoffLocation = getLocationByAddress(city, dropoffAddress);

  if (!pickupLocation || !dropoffLocation) {
    showNotification('Please select pickup and dropoff locations from the list or map', 'error');
    return;
  }

  const rideData = {
    pickupLocation: {
      address: pickupLocation.address,
      coordinates: pickupLocation.coordinates
    },
    dropoffLocation: {
      address: dropoffLocation.address,
      coordinates: dropoffLocation.coordinates
    },
    vehicleType
  };

  try {
    const response = await fetch(`${API_URL}/rides`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(rideData)
    });

    const data = await response.json();

    if (data.success) {
      currentRide = data.data;
      
      // Show available drivers search UI
      showAvailableDriversSearch(pickupLocation, dropoffLocation, vehicleType);
      
      // Emit socket event to search for nearby drivers
      if (socket) {
        socket.emit('search-nearby-drivers', {
          rideId: currentRide._id,
          pickupLocation: pickupLocation.coordinates,
          dropoffLocation: dropoffLocation.coordinates,
          vehicleType: vehicleType,
          maxDistance: 10
        });
      }
      
      // Subscribe to ride updates
      socket.emit('join-ride', currentRide._id);
      
      // MOCK: Simulate finding drivers after 2-3 seconds (for testing)
      // Remove this when backend is ready
      setTimeout(() => {
        const mockDrivers = generateMockDrivers(vehicleType);
        console.log('Mock drivers found:', mockDrivers);
        displayAvailableDrivers(mockDrivers);
      }, 2500);
      
    } else {
      showNotification(data.message, 'error');
    }
  } catch (error) {
    showNotification('Failed to book ride: ' + error.message, 'error');
  }
}

function showAvailableDriversSearch(pickupLocation, dropoffLocation, vehicleType) {
  document.getElementById('ride-form').style.display = 'none';
  document.getElementById('available-drivers-search').classList.remove('hidden');
  displaySearchingSpinner();
}

function displaySearchingSpinner() {
  const driversList = document.getElementById('searching-drivers-list');
  const vehicleType = document.getElementById('ride-vehicle-type').value;
  driversList.innerHTML = `
    <div class="searching-spinner">
      <div class="spinner"></div>
      <div class="searching-status">Searching for nearby <strong>${vehicleType}</strong> drivers...</div>
    </div>
  `;
}

function displayAvailableDrivers(drivers) {
  const driversList = document.getElementById('searching-drivers-list');
  
  if (!drivers || drivers.length === 0) {
    driversList.innerHTML = `
      <div class="searching-spinner">
        <div class="searching-status">No drivers available at the moment. Please try again later.</div>
      </div>
    `;
    return;
  }

  driversList.innerHTML = drivers.map(driver => `
    <div class="driver-card">
      <div class="driver-header">
        <div class="driver-avatar">${driver.name.charAt(0).toUpperCase()}</div>
        <div class="driver-info">
          <h4>${driver.name}</h4>
          <div class="driver-rating">
            <span class="stars">★ ${driver.rating || 4.5}</span> · ${driver.totalRides || 0} rides
          </div>
        </div>
      </div>
      
      <div class="driver-vehicle">
        🚗 ${driver.vehicleInfo?.vehicleModel || driver.vehicle || 'Vehicle'} · ${driver.vehicleInfo?.vehicleColor || driver.color || 'N/A'}
      </div>
      
      <div class="driver-details">
        <div class="driver-detail-item">
          <span class="driver-detail-label">Distance:</span>
          <span class="driver-distance">${driver.distance || (Math.random() * 5 + 0.5).toFixed(1)} km</span>
        </div>
        <div class="driver-detail-item">
          <span class="driver-detail-label">ETA:</span>
          <span class="driver-eta">${driver.eta || Math.floor(Math.random() * 8 + 2)} min</span>
        </div>
      </div>
      
      <div class="driver-actions">
        ${currentUser && currentUser.role === 'driver' ? `<button class="btn btn-primary btn-small" onclick="acceptRide('${driver._id}')">Accept Ride</button>` : ''}
      </div>
    </div>
  `).join('');
}

function generateMockDrivers(vehicleType) {
  const names = ['Raj Kumar', 'Priya Singh', 'Amit Patel', 'Sneha Gupta', 'Rohit Sharma', 'Ananya Das'];
  const models = {
    bike: ['Hero Honda', 'Bajaj Pulsar', 'TVS Apache'],
    auto: ['Bajaj Auto', 'Tuk-Tuk Pro', 'Auto Rickshaw'],
    car: ['Toyota Etios', 'Maruti Swift', 'Hyundai i20', 'Tata Nexon'],
    suv: ['Toyota Fortuner', 'Mahindra XUV500', 'Skoda Kodiaq']
  };
  const colors = ['White', 'Black', 'Red', 'Blue', 'Silver', 'Grey'];
  
  const count = Math.floor(Math.random() * 3) + 2; // 2-4 drivers
  const drivers = [];
  
  for (let i = 0; i < count; i++) {
    drivers.push({
      _id: `mock_${Date.now()}_${i}`,
      name: names[Math.floor(Math.random() * names.length)],
      rating: (Math.random() * 1 + 4).toFixed(1), // 4.0-5.0
      totalRides: Math.floor(Math.random() * 300) + 50,
      vehicle: models[vehicleType][Math.floor(Math.random() * models[vehicleType].length)],
      color: colors[Math.floor(Math.random() * colors.length)],
      distance: (Math.random() * 5 + 0.5).toFixed(1),
      eta: Math.floor(Math.random() * 8 + 2),
      vehicleInfo: {
        vehicleModel: models[vehicleType][Math.floor(Math.random() * models[vehicleType].length)],
        vehicleColor: colors[Math.floor(Math.random() * colors.length)]
      }
    });
  }
  
  return drivers;
}

// Geolocation Functions
function calculateDistance(lat1, lon1, lat2, lon2) {
  // Haversine formula to calculate distance between two coordinates
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function findCityFromCoordinates(latitude, longitude) {
  // Find the nearest city from given coordinates
  let nearestCity = null;
  let minDistance = Infinity;
  
  for (let cityName in LOCATION_CATALOG) {
    const locations = LOCATION_CATALOG[cityName];
    
    for (let location of locations) {
      const [locLon, locLat] = location.coordinates;
      const distance = calculateDistance(latitude, longitude, locLat, locLon);
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestCity = {
          city: cityName,
          location: location,
          distance: distance
        };
      }
    }
  }
  
  return nearestCity;
}

window.useMyLocation = function() {
  const geolocationBtn = document.getElementById('geolocation-btn');
  const statusDiv = document.getElementById('geolocation-status');
  
  // Check if browser supports geolocation
  if (!navigator.geolocation) {
    showNotification('Geolocation is not supported by your browser', 'error');
    return;
  }
  
  // Update UI to show loading
  geolocationBtn.disabled = true;
  geolocationBtn.textContent = '📍 Detecting location...';
  if (statusDiv) statusDiv.textContent = 'Getting your location...';
  
  navigator.geolocation.getCurrentPosition(
    function(position) {
      const { latitude, longitude } = position.coords;
      
      console.log(`Current location: ${latitude}, ${longitude}`);
      
      // Find nearest city
      const nearestCity = findCityFromCoordinates(latitude, longitude);
      
      if (!nearestCity) {
        showNotification('Could not determine your city. Please select manually.', 'warning');
        geolocationBtn.disabled = false;
        geolocationBtn.textContent = '📍 Use My Current Location';
        return;
      }
      
      console.log(`Nearest city: ${nearestCity.city} (${nearestCity.distance.toFixed(1)}km away)`);
      
      // Update city dropdown
      const citySelect = document.getElementById('ride-city');
      citySelect.value = nearestCity.city;
      
      // Trigger city change to load locations
      citySelect.dispatchEvent(new Event('change'));
      
      // Store user coordinates for pickup
      userCurrentLocation = {
        latitude: latitude,
        longitude: longitude,
        city: nearestCity.city,
        accuracy: position.coords.accuracy
      };
      
      // Show booking map
      setTimeout(() => {
        initBookingMap();
        
        // Add user location marker to map
        if (bookingMap) {
          // Remove existing user marker if any
          if (userLocationMarker) {
            bookingMap.removeLayer(userLocationMarker);
          }
          
          // Add blue marker for user location
          userLocationMarker = L.circleMarker(
            [latitude, longitude],
            {
              color: '#0a6d82',
              radius: 8,
              weight: 3,
              opacity: 1,
              fillOpacity: 0.8,
              fillColor: '#0a6d82'
            }
          ).addTo(bookingMap)
            .bindPopup(`<strong>Your Location</strong><br>Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`);
          
          // Center map on user location
          bookingMap.setView([latitude, longitude], 15);
          
          // Auto-select pickup location
          pickupLocation = {
            latitude: latitude,
            longitude: longitude,
            name: 'Your Current Location',
            address: `${nearestCity.location.address}`
          };
          pickupPickedFromMap = true;
          
          document.getElementById('pickup-location-display').textContent = pickupLocation.address || 'Your Current Location';
          
          // Show success message
          showNotification(`Location detected! Starting from ${nearestCity.location.address}`, 'success');
          
          // Switch to dropoff mode
          driverWillPickup = false;
          setLocationMode('dropoff');
        }
      }, 500);
      
      // Update button state
      geolocationBtn.disabled = false;
      geolocationBtn.textContent = '📍 Location Found!';
      if (statusDiv) statusDiv.textContent = `Location detected: ${nearestCity.city}`;
      
    },
    function(error) {
      // Handle geolocation error
      let errorMessage = 'Unable to get your location';
      
      switch(error.code) {
        case error.PERMISSION_DENIED:
          errorMessage = 'Location permission denied. Please enable it in browser settings.';
          break;
        case error.POSITION_UNAVAILABLE:
          errorMessage = 'Location information unavailable. Please try again.';
          break;
        case error.TIMEOUT:
          errorMessage = 'Location request timed out. Please try again.';
          break;
      }
      
      showNotification(errorMessage, 'error');
      console.error('Geolocation error:', error);
      
      // Reset button
      geolocationBtn.disabled = false;
      geolocationBtn.textContent = '📍 Use My Current Location';
      if (statusDiv) statusDiv.textContent = 'Location detection failed';
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
};

// Make acceptRide available globally
window.acceptRide = acceptRide;
window.togglePassword = togglePassword;
window.sendRiderMessage = sendRiderMessage;
window.sendDriverMessage = sendDriverMessage;
window.setRating = setRating;
window.skipFeedback = skipFeedback;
window.setLocationMode = setLocationMode;
window.backToBookingForm = function() {
  console.log('Going back to booking form');
  document.getElementById('available-drivers-search').classList.add('hidden');
  document.getElementById('ride-form').style.display = 'block';
  
  // Reset booking state
  availableDriversList = [];
  currentRide = null;
  
  // Clear the search
  document.getElementById('searching-drivers-list').innerHTML = '';
  
  showNotification('Search cancelled. Ready for new booking.', 'info');
};
