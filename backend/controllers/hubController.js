const Hub = require('../models/Hub');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const cache = require('../utils/cache');

const HUBS_CACHE_KEY = 'hubs:all';
const HUBS_CACHE_TTL_SECONDS = 60;

/**
 * GET /api/v1/hubs
 * Public endpoint returning operational courier hubs with 60s in-memory caching.
 */
const getHubs = asyncHandler(async (req, res) => {
  const cachedHubs = cache.get(HUBS_CACHE_KEY);

  if (cachedHubs !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({
      success: true,
      message: 'Operational hubs retrieved successfully',
      data: cachedHubs,
    });
  }

  const hubs = await Hub.find({ isOperational: true }).sort({ name: 1 });
  cache.set(HUBS_CACHE_KEY, hubs, HUBS_CACHE_TTL_SECONDS);

  res.set('X-Cache', 'MISS');
  return res.status(200).json({
    success: true,
    message: 'Operational hubs retrieved successfully',
    data: hubs,
  });
});

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to update a hub and invalidate the hubs:all cache.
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

  cache.del(HUBS_CACHE_KEY);

  return res.status(200).json({
    success: true,
    message: 'Hub updated successfully',
    data: hub,
  });
});

module.exports = { getHubs, updateHub };
