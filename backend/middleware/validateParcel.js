/**
 * Validates POST /api/v1/parcels request body before any database operation.
 */
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string.',
    });
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || Number.isNaN(parsedWeight) || parsedWeight <= 0) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number greater than 0.',
    });
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either "standard" or "express".',
    });
  }

  return next();
}

module.exports = validateParcel;
