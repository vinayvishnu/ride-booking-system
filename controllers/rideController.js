const Ride = require('../models/Ride');
const User = require('../models/User');
const { errorResponse, successResponse, calculateDistance, calculateFare, estimateDuration } = require('../utils/helpers');

// @desc    Create a new ride request
// @route   POST /api/rides
// @access  Private (Rider only)
const createRide = async (req, res) => {
  try {
    const { pickupLocation, dropoffLocation, vehicleType } = req.body;

    // Validate input
    if (!pickupLocation || !dropoffLocation || !vehicleType) {
      return errorResponse(res, 400, 'Please provide all required fields');
    }

    // Calculate distance
    const distance = calculateDistance(
      pickupLocation.coordinates[1],
      pickupLocation.coordinates[0],
      dropoffLocation.coordinates[1],
      dropoffLocation.coordinates[0]
    );

    // Calculate fare
    const fare = calculateFare(distance, vehicleType);

    // Estimate duration
    const duration = estimateDuration(distance);

    // Create ride
    const ride = await Ride.create({
      rider: req.user._id,
      pickupLocation,
      dropoffLocation,
      vehicleType,
      distance: distance.toFixed(2),
      duration,
      fare,
      status: 'searching'
    });

    const populatedRide = await Ride.findById(ride._id).populate('rider', 'name phone rating');

    // Emit socket event for nearby drivers (handled in socket.js)
    if (req.io) {
      req.io.emit('new-ride-request', populatedRide);
    }

    return successResponse(res, 201, 'Ride created successfully', populatedRide);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Get all rides for current user
// @route   GET /api/rides
// @access  Private
const getRides = async (req, res) => {
  try {
    const query = req.user.role === 'rider' 
      ? { rider: req.user._id }
      : { driver: req.user._id };

    const rides = await Ride.find(query)
      .populate('rider', 'name phone rating')
      .populate('driver', 'name phone rating vehicleInfo')
      .sort({ createdAt: -1 });

    return successResponse(res, 200, 'Rides retrieved successfully', rides);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Get single ride by ID
// @route   GET /api/rides/:id
// @access  Private
const getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('rider', 'name phone rating')
      .populate('driver', 'name phone rating vehicleInfo');

    if (!ride) {
      return errorResponse(res, 404, 'Ride not found');
    }

    // Check if user is authorized to view this ride
    if (ride.rider._id.toString() !== req.user._id.toString() && 
        (!ride.driver || ride.driver._id.toString() !== req.user._id.toString())) {
      return errorResponse(res, 403, 'Not authorized to view this ride');
    }

    return successResponse(res, 200, 'Ride retrieved successfully', ride);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Accept a ride (Driver)
// @route   PUT /api/rides/:id/accept
// @access  Private (Driver only)
const acceptRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id).populate('rider', 'name phone');

    if (!ride) {
      return errorResponse(res, 404, 'Ride not found');
    }

    if (ride.status !== 'searching') {
      return errorResponse(res, 400, 'Ride is no longer available');
    }

    // Update ride
    ride.driver = req.user._id;
    ride.status = 'accepted';
    await ride.save();

    const populatedRide = await Ride.findById(ride._id)
      .populate('rider', 'name phone rating')
      .populate('driver', 'name phone rating vehicleInfo');

    // Update driver status
    await User.findByIdAndUpdate(req.user._id, { driverStatus: 'on-ride' });

    // Emit socket event to rider
    if (req.io) {
      req.io.emit(`ride-accepted-${ride._id}`, populatedRide);
      req.io.emit(`rider-notification-${ride.rider._id}`, {
        type: 'ride-accepted',
        ride: populatedRide
      });
    }

    return successResponse(res, 200, 'Ride accepted successfully', populatedRide);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Update ride status
// @route   PUT /api/rides/:id/status
// @access  Private (Driver only)
const updateRideStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['arrived', 'started', 'completed'];

    if (!validStatuses.includes(status)) {
      return errorResponse(res, 400, 'Invalid status');
    }

    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return errorResponse(res, 404, 'Ride not found');
    }

    if (ride.driver.toString() !== req.user._id.toString()) {
      return errorResponse(res, 403, 'Not authorized to update this ride');
    }

    // Update status
    ride.status = status;

    if (status === 'started') {
      ride.startTime = new Date();
    } else if (status === 'completed') {
      ride.endTime = new Date();
      ride.paymentStatus = 'completed';
      
      // Calculate actual duration
      if (ride.startTime) {
        const durationMs = ride.endTime - ride.startTime;
        ride.actualDuration = Math.round(durationMs / 60000); // Convert to minutes
      }

      // Update user statistics
      await User.findByIdAndUpdate(ride.rider, { $inc: { totalRides: 1 } });
      await User.findByIdAndUpdate(ride.driver, { 
        $inc: { totalRides: 1, earnings: ride.fare.totalFare },
        driverStatus: 'available'
      });
    }

    await ride.save();

    const populatedRide = await Ride.findById(ride._id)
      .populate('rider', 'name phone rating')
      .populate('driver', 'name phone rating vehicleInfo');

    // Emit socket event
    if (req.io) {
      req.io.emit(`ride-status-${ride._id}`, populatedRide);
      req.io.emit(`rider-notification-${ride.rider._id}`, {
        type: 'ride-status-update',
        ride: populatedRide
      });
    }

    return successResponse(res, 200, 'Ride status updated', populatedRide);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Cancel a ride
// @route   PUT /api/rides/:id/cancel
// @access  Private
const cancelRide = async (req, res) => {
  try {
    const { reason } = req.body;
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return errorResponse(res, 404, 'Ride not found');
    }

    // Check authorization
    const isRider = ride.rider.toString() === req.user._id.toString();
    const isDriver = ride.driver && ride.driver.toString() === req.user._id.toString();

    if (!isRider && !isDriver) {
      return errorResponse(res, 403, 'Not authorized to cancel this ride');
    }

    if (['completed', 'cancelled'].includes(ride.status)) {
      return errorResponse(res, 400, 'Cannot cancel this ride');
    }

    // Update ride
    ride.status = 'cancelled';
    ride.cancelledBy = req.user._id;
    ride.cancellationReason = reason || 'No reason provided';
    await ride.save();

    // If driver had accepted, make them available again
    if (ride.driver) {
      await User.findByIdAndUpdate(ride.driver, { driverStatus: 'available' });
    }

    const populatedRide = await Ride.findById(ride._id)
      .populate('rider', 'name phone rating')
      .populate('driver', 'name phone rating vehicleInfo');

    // Emit socket event
    if (req.io) {
      req.io.emit(`ride-cancelled-${ride._id}`, populatedRide);
      if (isDriver && ride.rider) {
        req.io.emit(`rider-notification-${ride.rider._id}`, {
          type: 'ride-cancelled',
          ride: populatedRide
        });
      } else if (isRider && ride.driver) {
        req.io.emit(`driver-notification-${ride.driver._id}`, {
          type: 'ride-cancelled',
          ride: populatedRide
        });
      }
    }

    return successResponse(res, 200, 'Ride cancelled successfully', populatedRide);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Rate a ride
// @route   PUT /api/rides/:id/rate
// @access  Private (Rider only)
const rateRide = async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return errorResponse(res, 404, 'Ride not found');
    }

    if (ride.rider.toString() !== req.user._id.toString()) {
      return errorResponse(res, 403, 'Not authorized to rate this ride');
    }

    if (ride.status !== 'completed') {
      return errorResponse(res, 400, 'Can only rate completed rides');
    }

    if (rating < 1 || rating > 5) {
      return errorResponse(res, 400, 'Rating must be between 1 and 5');
    }

    ride.rating = rating;
    ride.feedback = feedback || '';
    await ride.save();

    // Update driver's average rating
    const driverRides = await Ride.find({ 
      driver: ride.driver, 
      rating: { $ne: null } 
    });
    
    const avgRating = driverRides.reduce((sum, r) => sum + r.rating, 0) / driverRides.length;
    await User.findByIdAndUpdate(ride.driver, { rating: avgRating.toFixed(1) });

    return successResponse(res, 200, 'Ride rated successfully', ride);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

// @desc    Get available rides for drivers and riders (nearby)
// @route   GET /api/rides/available
// @access  Private (Driver or Rider)
const getAvailableRides = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 10 } = req.query;

    if (!longitude || !latitude) {
      return errorResponse(res, 400, 'Please provide current location');
    }

    let query = {
      status: 'searching',
      'pickupLocation.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: maxDistance * 1000 // Convert km to meters
        }
      }
    };

    // Only filter by vehicleType if user is a driver and has vehicleInfo
    if (req.user.role === 'driver' && req.user.vehicleInfo && req.user.vehicleInfo.vehicleType) {
      query.vehicleType = req.user.vehicleInfo.vehicleType;
    }

    const rides = await Ride.find(query)
      .populate('rider', 'name phone rating')
      .limit(10);

    return successResponse(res, 200, 'Available rides retrieved', rides);
  } catch (error) {
    console.error(error);
    return errorResponse(res, 500, 'Server error', error.message);
  }
};

module.exports = {
  createRide,
  getRides,
  getRideById,
  acceptRide,
  updateRideStatus,
  cancelRide,
  rateRide,
  getAvailableRides
};
