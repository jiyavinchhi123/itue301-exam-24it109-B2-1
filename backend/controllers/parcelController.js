const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(baseCharge * multiplier);
}

function generateTrackingId() {
  const timestamp = Date.now();
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${timestamp}${randomDigits}`;
}

/**
 * POST /api/v1/parcels
 * Customer-only endpoint to book a parcel with hub validation and server-calculated charge.
 */
const createParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
    throw new AppError('A valid originHubId is required.', 400);
  }

  const originHub = await Hub.findById(originHubId);
  if (!originHub || originHub.isOperational !== true) {
    throw new AppError('Selected origin hub does not exist or is not operational.', 400);
  }

  const numericWeight = Number(weightKg);
  const resolvedServiceType = serviceType || 'standard';
  const charge = calculateCharge(numericWeight, resolvedServiceType);

  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId: originHub._id,
    destinationCity: destinationCity.trim(),
    weightKg: numericWeight,
    serviceType: resolvedServiceType,
    status: 'booked',
    charge,
  });

  const customer = await Customer.findById(req.user.id).select('email');

  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer ? customer.email : '',
  });

  return res.status(201).json({
    success: true,
    message: 'Parcel booked successfully',
    data: parcel,
  });
});

/**
 * GET /api/v1/parcels/my
 * Customer-only endpoint returning parcels belonging strictly to req.user.id,
 * sorted newest first with populated originHubId (name, city).
 */
const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  return res.status(200).json({
    success: true,
    message: 'Parcels retrieved successfully',
    data: parcels,
  });
});

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Authenticated owner-only endpoint to cancel a booked parcel.
 */
const cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    throw new AppError('Parcel not found.', 404);
  }

  if (parcel.customerId.toString() !== req.user.id) {
    throw new AppError('You are not authorized to cancel this parcel.', 403);
  }

  if (parcel.status !== 'booked') {
    throw new AppError('Only parcels with status "booked" can be cancelled.', 400);
  }

  parcel.status = 'cancelled';
  await parcel.save();

  return res.status(200).json({
    success: true,
    message: 'Parcel cancelled successfully',
    data: parcel,
  });
});

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent-only endpoint enforcing strict sequential progression:
 * booked -> in-transit -> out-for-delivery -> delivered.
 */
const updateParcelStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    throw new AppError('Parcel not found.', 404);
  }

  if (parcel.status === 'cancelled') {
    throw new AppError('Cancelled parcels cannot progress to another status.', 400);
  }

  const currentIndex = FLOW.indexOf(parcel.status);
  const newIndex = FLOW.indexOf(status);

  if (newIndex === -1 || newIndex !== currentIndex + 1) {
    throw new AppError(
      `Invalid status transition from "${parcel.status}" to "${status}".`,
      400
    );
  }

  parcel.status = status;
  await parcel.save();

  return res.status(200).json({
    success: true,
    message: 'Parcel status updated successfully',
    data: parcel,
  });
});

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
