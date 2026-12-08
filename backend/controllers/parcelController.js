const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const ALLOWED_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(baseCharge * multiplier);
}

function generateTrackingId() {
  const timestampPart = Date.now().toString().slice(-6);
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `SP-${timestampPart}-${randomPart}`;
}

/**
 * POST /api/v1/parcels
 * Customer-only endpoint to book a parcel with server-calculated charge.
 */
const createParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId) {
    throw new AppError('originHubId is required.', 400);
  }

  const originHub = await Hub.findById(originHubId);
  if (!originHub || !originHub.isOperational) {
    throw new AppError('Selected origin hub is not available.', 404);
  }

  const numericWeight = Number(weightKg);
  const charge = calculateCharge(numericWeight, serviceType);

  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customer: req.user.id,
    originHub: originHub._id,
    destinationCity: destinationCity.trim(),
    weightKg: numericWeight,
    serviceType,
    status: 'booked',
    charge,
  });

  return res.status(201).json({
    success: true,
    message: 'Parcel booked successfully',
    data: parcel,
  });
});

/**
 * GET /api/v1/parcels/my
 * Customer-only endpoint returning parcels belonging to req.user.id.
 */
const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customer: req.user.id }).sort({ createdAt: -1 });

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

  if (parcel.customer.toString() !== req.user.id) {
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
 * Agent-only endpoint to update a parcel's delivery status.
 */
const updateParcelStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!ALLOWED_STATUSES.includes(status)) {
    throw new AppError(
      `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}.`,
      400
    );
  }

  const parcel = await Parcel.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!parcel) {
    throw new AppError('Parcel not found.', 404);
  }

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
