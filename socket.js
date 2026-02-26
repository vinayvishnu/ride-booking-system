const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

const initializeSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Handle socket connections
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId} (${socket.userRole})`);

    // Join user-specific room
    socket.join(`user-${socket.userId}`);

    // Driver location update
    socket.on('driver-location-update', async (data) => {
      try {
        if (socket.userRole !== 'driver') {
          return socket.emit('error', { message: 'Only drivers can update location' });
        }

        const { longitude, latitude } = data;
        
        // Update driver location in database
        await User.findByIdAndUpdate(socket.userId, {
          currentLocation: {
            type: 'Point',
            coordinates: [longitude, latitude]
          }
        });

        // Broadcast location to riders tracking this driver
        socket.broadcast.emit(`driver-location-${socket.userId}`, {
          driverId: socket.userId,
          longitude,
          latitude,
          timestamp: new Date()
        });

        console.log(`Driver ${socket.userId} location updated: [${longitude}, ${latitude}]`);
      } catch (error) {
        console.error('Error updating driver location:', error);
        socket.emit('error', { message: 'Failed to update location' });
      }
    });

    // Track driver location (for riders)
    socket.on('track-driver', (driverId) => {
      socket.join(`tracking-driver-${driverId}`);
      console.log(`User ${socket.userId} is tracking driver ${driverId}`);
    });

    // Stop tracking driver
    socket.on('stop-tracking-driver', (driverId) => {
      socket.leave(`tracking-driver-${driverId}`);
      console.log(`User ${socket.userId} stopped tracking driver ${driverId}`);
    });

    // Join ride room
    socket.on('join-ride', (rideId) => {
      socket.join(`ride-${rideId}`);
      console.log(`User ${socket.userId} joined ride room: ${rideId}`);
    });

    // Leave ride room
    socket.on('leave-ride', (rideId) => {
      socket.leave(`ride-${rideId}`);
      console.log(`User ${socket.userId} left ride room: ${rideId}`);
    });

    // Send message in ride
    socket.on('ride-message', async (data) => {
      const { rideId, message } = data;
      
      io.to(`ride-${rideId}`).emit('new-ride-message', {
        userId: socket.userId,
        userRole: socket.userRole,
        message,
        timestamp: new Date()
      });
    });

    // Driver goes online
    socket.on('driver-online', async () => {
      if (socket.userRole !== 'driver') {
        return socket.emit('error', { message: 'Only drivers can go online' });
      }

      await User.findByIdAndUpdate(socket.userId, { driverStatus: 'available' });
      socket.broadcast.emit('driver-status-change', {
        driverId: socket.userId,
        status: 'available'
      });
      
      console.log(`Driver ${socket.userId} is now online`);
    });

    // Driver goes offline
    socket.on('driver-offline', async () => {
      if (socket.userRole !== 'driver') {
        return socket.emit('error', { message: 'Only drivers can go offline' });
      }

      await User.findByIdAndUpdate(socket.userId, { driverStatus: 'offline' });
      socket.broadcast.emit('driver-status-change', {
        driverId: socket.userId,
        status: 'offline'
      });
      
      console.log(`Driver ${socket.userId} is now offline`);
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId}`);
      
      // If driver disconnects, set them as offline
      if (socket.userRole === 'driver') {
        await User.findByIdAndUpdate(socket.userId, { driverStatus: 'offline' });
      }
    });

    // Error handling
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });

  return io;
};

module.exports = initializeSocket;
