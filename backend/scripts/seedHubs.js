require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');

const HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Anand Express Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Vadodara Dispatch Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const hubData of HUBS) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const total = await Hub.countDocuments();
    console.log(`Hubs seeded successfully. Total hubs in collection: ${total}`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed hubs:', err.message);
    process.exit(1);
  }
};

seedHubs();
