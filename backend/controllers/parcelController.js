const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const ALLOWED_TRANSITIONS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const calculateParcelCharge = (weightKg, serviceType) => {
  const baseCharge = 50 + 20 * weightKg;
  const total = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(total);
};

const generateTrackingId = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
};

const findParcelByIdOrTracking = async (identifier) => {
  if (mongoose.isValidObjectId(identifier)) {
    return Parcel.findById(identifier);
  }
  if (typeof identifier === 'string' && identifier.startsWith('SP')) {
    return Parcel.findOne({ trackingId: identifier });
  }
  return Parcel.findById(identifier);
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required.',
      });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Origin hub does not exist.',
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: `Origin hub "${hub.name}" is currently non-operational.`,
      });
    }

    // Ignore any client-submitted charge and compute strictly on backend
    const charge = calculateParcelCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity,
      weightKg,
      serviceType,
      charge,
      status: 'booked',
    });

    const populatedParcel = await Parcel.findById(parcel._id).populate(
      'originHubId',
      'name city'
    );

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit async notification event without blocking the HTTP 201 response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({
      success: true,
      parcel: populatedParcel,
    });
  } catch (err) {
    return next(err);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city')
      .lean();

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel in "${parcel.status}" status. Only booked parcels can be cancelled.`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    const populatedParcel = await Parcel.findById(parcel._id)
      .populate('originHubId', 'name city')
      .lean();

    return res.status(200).json({
      success: true,
      parcel: populatedParcel,
    });
  } catch (err) {
    return next(err);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body;

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: 'New status is required.',
      });
    }

    const parcel = await findParcelByIdOrTracking(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const expectedNext = ALLOWED_TRANSITIONS[parcel.status];
    if (!expectedNext || expectedNext !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${nextStatus}".`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    const populatedParcel = await Parcel.findById(parcel._id)
      .populate('originHubId', 'name city')
      .lean();

    return res.status(200).json({
      success: true,
      parcel: populatedParcel,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
