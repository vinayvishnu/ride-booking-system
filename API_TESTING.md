# API Testing Guide

This document provides sample API requests for testing the Ride Booking System.

## Base URL
```
http://localhost:5000/api
```

## Authentication Flow

### 1. Register a Rider

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Rider",
    "email": "alice@example.com",
    "password": "password123",
    "phone": "9876543210",
    "role": "rider"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "_id": "...",
    "name": "Alice Rider",
    "email": "alice@example.com",
    "phone": "9876543210",
    "role": "rider",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Register a Driver

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Bob Driver",
    "email": "bob@example.com",
    "password": "password123",
    "phone": "9876543211",
    "role": "driver",
    "vehicleInfo": {
      "vehicleType": "car",
      "vehicleNumber": "KA01AB1234",
      "vehicleModel": "Toyota Camry",
      "vehicleColor": "Black"
    }
  }'
```

### 3. Login

**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "password123"
  }'
```

## Rider Workflow

### 1. Create a Ride Request

**Request:**
```bash
curl -X POST http://localhost:5000/api/rides \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_RIDER_TOKEN" \
  -d '{
    "pickupLocation": {
      "address": "MG Road, Bangalore",
      "coordinates": [77.5946, 12.9716]
    },
    "dropoffLocation": {
      "address": "Koramangala, Bangalore",
      "coordinates": [77.6246, 12.9279]
    },
    "vehicleType": "car"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Ride created successfully",
  "data": {
    "_id": "...",
    "rider": {...},
    "pickupLocation": {...},
    "dropoffLocation": {...},
    "vehicleType": "car",
    "status": "searching",
    "fare": {
      "baseFare": 50,
      "distanceFare": 72,
      "totalFare": 122
    },
    "distance": "4.83",
    "duration": 10
  }
}
```

### 2. Get My Rides

**Request:**
```bash
curl -X GET http://localhost:5000/api/rides \
  -H "Authorization: Bearer YOUR_RIDER_TOKEN"
```

### 3. Cancel a Ride

**Request:**
```bash
curl -X PUT http://localhost:5000/api/rides/RIDE_ID/cancel \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_RIDER_TOKEN" \
  -d '{
    "reason": "Changed my mind"
  }'
```

### 4. Rate a Completed Ride

**Request:**
```bash
curl -X PUT http://localhost:5000/api/rides/RIDE_ID/rate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_RIDER_TOKEN" \
  -d '{
    "rating": 5,
    "feedback": "Excellent service!"
  }'
```

## Driver Workflow

### 1. Update Driver Status to Available

**Request:**
```bash
curl -X PUT http://localhost:5000/api/auth/driver/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DRIVER_TOKEN" \
  -d '{
    "status": "available"
  }'
```

### 2. Get Available Rides Nearby

**Request:**
```bash
curl -X GET "http://localhost:5000/api/rides/driver/available?latitude=12.9716&longitude=77.5946&maxDistance=10" \
  -H "Authorization: Bearer YOUR_DRIVER_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "message": "Available rides retrieved",
  "data": [
    {
      "_id": "...",
      "rider": {
        "name": "Alice Rider",
        "phone": "9876543210",
        "rating": 5.0
      },
      "pickupLocation": {...},
      "dropoffLocation": {...},
      "vehicleType": "car",
      "status": "searching",
      "fare": {"totalFare": 122}
    }
  ]
}
```

### 3. Accept a Ride

**Request:**
```bash
curl -X PUT http://localhost:5000/api/rides/RIDE_ID/accept \
  -H "Authorization: Bearer YOUR_DRIVER_TOKEN"
```

### 4. Update Ride Status - Arrived at Pickup

**Request:**
```bash
curl -X PUT http://localhost:5000/api/rides/RIDE_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DRIVER_TOKEN" \
  -d '{
    "status": "arrived"
  }'
```

### 5. Update Ride Status - Start Ride

**Request:**
```bash
curl -X PUT http://localhost:5000/api/rides/RIDE_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DRIVER_TOKEN" \
  -d '{
    "status": "started"
  }'
```

### 6. Update Ride Status - Complete Ride

**Request:**
```bash
curl -X PUT http://localhost:5000/api/rides/RIDE_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DRIVER_TOKEN" \
  -d '{
    "status": "completed"
  }'
```

## WebSocket Testing

### Connection

```javascript
const socket = io('http://localhost:5000', {
  auth: {
    token: 'YOUR_JWT_TOKEN'
  }
});

socket.on('connect', () => {
  console.log('Connected to WebSocket server');
});
```

### Driver Location Update

```javascript
socket.emit('driver-location-update', {
  latitude: 12.9716,
  longitude: 77.5946
});
```

### Join Ride Room

```javascript
socket.emit('join-ride', 'RIDE_ID');
```

### Listen for Ride Updates

```javascript
socket.on('ride-status-RIDE_ID', (ride) => {
  console.log('Ride status updated:', ride);
});

socket.on('new-ride-request', (ride) => {
  console.log('New ride request:', ride);
});
```

## Testing Workflow

### Complete End-to-End Test

1. **Register two users** (one rider, one driver)
2. **Driver goes online** (update status to available)
3. **Rider creates a ride request**
4. **Driver gets available rides** (should see the new request)
5. **Driver accepts the ride**
6. **Driver updates status** to arrived → started → completed
7. **Rider rates the ride**
8. **Both users check their ride history**

## Sample Coordinates (Indian Cities)

```javascript
// Bangalore
Pickup: [77.5946, 12.9716]    // MG Road
Dropoff: [77.6246, 12.9279]   // Koramangala

// Mumbai
Pickup: [72.8777, 19.0760]    // Mumbai Central
Dropoff: [72.8258, 18.9750]   // Colaba

// Delhi
Pickup: [77.2090, 28.6139]    // Connaught Place
Dropoff: [77.2167, 28.6358]   // Chandni Chowk

// Hyderabad
Pickup: [78.4867, 17.3850]    // Hitech City
Dropoff: [78.4744, 17.4065]   // Jubilee Hills
```

## Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized, no token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "User role 'rider' is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Ride not found"
}
```

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

## Health Check

```bash
curl -X GET http://localhost:5000/api/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2026-02-26T10:30:00.000Z"
}
```

---

## Postman Collection

You can import these requests into Postman by creating a new collection and adding:

1. Create environment variables:
   - `BASE_URL`: http://localhost:5000/api
   - `RIDER_TOKEN`: (will be set after login)
   - `DRIVER_TOKEN`: (will be set after login)

2. Add all the above requests with proper variables

3. Use Pre-request Scripts to automatically save tokens:
```javascript
if (pm.response.json().data && pm.response.json().data.token) {
  pm.environment.set("RIDER_TOKEN", pm.response.json().data.token);
}
```
