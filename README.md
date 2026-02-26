# Ride Booking System

A real-time ride booking web application for India, supporting both riders and drivers.

## Features
- User registration and login (Rider or Driver)
- Real-time location detection and OpenStreetMap integration
- City selection and route mapping
- Vehicle booking and ride matching
- Driver dashboard with ride requests and status updates
- Real-time chat between rider and driver during active rides
- Ride history and feedback

## Getting Started

### Prerequisites
- Node.js (v14+ recommended)
- MongoDB

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/ride-booking-system.git
   cd ride-booking-system
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Create a `.env` file with:
     ```
     PORT=5000
     MONGO_URI=mongodb://localhost:27017/ride-booking
     JWT_SECRET=your_jwt_secret
     ```
4. Start the server:
   ```bash
   npm run dev
   ```

### Usage
- Open `http://localhost:5000` in your browser.
- Register as a rider or driver.
- Riders can book rides, select cities, and chat with drivers.
- Drivers can go online, accept rides, update status, and chat with riders.

## Project Structure
```
ride-booking-system/
├── controllers/
├── middleware/
├── models/
├── public/
├── routes/
├── utils/
├── server.js
├── socket.js
├── package.json
├── README.md
```

## API Endpoints
- `/api/auth/register` — Register user
- `/api/auth/login` — Login user
- `/api/rides` — Create and manage rides
- `/api/rides/available` — Get available rides (for drivers)

## Technologies Used
- Node.js, Express.js
- MongoDB, Mongoose
- Socket.io (real-time chat)
- Leaflet.js (maps)
- HTML, CSS, JavaScript (frontend)

## License
MIT

## Author
- [Boya Vinay](https://github.com/<your-username>)

