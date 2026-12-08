const Hub = require('../models/Hub');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/v1/hubs
 * Public endpoint returning operational courier hubs.
 */
const getHubs = asyncHandler(async (req, res) => {
  const hubs = await Hub.find({ isOperational: true }).sort({ name: 1 });

  return res.status(200).json({
    success: true,
    message: 'Operational hubs retrieved successfully',
    data: hubs,
  });
});

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to update a hub's operational status or details.
 */
const updateHub = asyncHandler(async (req, res) => {
  const { name, city, isOperational } = req.body;
  const updates = {};

  if (name !== undefined) updates.name = String(name).trim();
  if (city !== undefined) updates.city = String(city).trim();
  if (isOperational !== undefined) updates.isOperational = Boolean(isOperational);

  if (Object.keys(updates).length === 0) {
    throw new AppError('No valid hub fields provided for update.', 400);
  }

  const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!hub) {
    throw new AppError('Hub not found.', 404);
  }

  return res.status(200).json({
    success: true,
    message: 'Hub updated successfully',
    data: hub,
  });
});

module.exports = { getHubs, updateHub };
