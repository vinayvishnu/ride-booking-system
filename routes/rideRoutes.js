const express = require('express');
const router = express.Router();

const {
	createRide,
	getRides,
	getRideById,
	acceptRide,
	updateRideStatus,
	cancelRide,
	rateRide,
	getAvailableRides
} = require('../controllers/rideController');
const { protect, authorize } = require('../middleware/auth');

// Rider routes
router.post('/', protect, authorize('rider'), createRide);
router.put('/:id/cancel', protect, cancelRide);
router.put('/:id/rate', protect, authorize('rider'), rateRide);

// Driver routes
router.get('/available', protect, authorize('rider', 'driver'), getAvailableRides);
router.put('/:id/accept', protect, authorize('driver'), acceptRide);
router.put('/:id/status', protect, authorize('driver'), updateRideStatus);

// Shared routes
router.get('/', protect, getRides);
router.get('/:id', protect, getRideById);

module.exports = router;
