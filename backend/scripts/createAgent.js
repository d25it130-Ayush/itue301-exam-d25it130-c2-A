require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Customer = require('../models/Customer');

const createAgent = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const name = process.argv[2] || 'SwiftParcel Agent';
    const email = (process.argv[3] || 'agent@swiftparcel.in').toLowerCase().trim();
    const password = process.argv[4] || 'Agent@1234';
    const phone = process.argv[5] || '9876543210';

    const hashedPassword = await bcrypt.hash(password, 10);

    const agent = await Customer.findOneAndUpdate(
      { email },
      {
        $set: {
          name,
          email,
          password: hashedPassword,
          phone,
          role: 'agent',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log(`Agent account ready: ${agent.email} (role: ${agent.role})`);
    process.exit(0);
  } catch (err) {
    console.error('Failed to create agent:', err.message);
    process.exit(1);
  }
};

createAgent();
