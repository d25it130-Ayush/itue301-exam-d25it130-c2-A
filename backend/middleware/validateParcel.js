const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string.',
    });
  }

  const parsedWeight =
    typeof weightKg === 'number'
      ? weightKg
      : typeof weightKg === 'string' && weightKg.trim() !== ''
        ? Number(weightKg)
        : NaN;

  if (!Number.isFinite(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a numeric value between 0.1 and 30.',
    });
  }

  if (!['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either "standard" or "express".',
    });
  }

  req.body.destinationCity = destinationCity.trim();
  req.body.weightKg = parsedWeight;
  next();
};

module.exports = validateParcel;
