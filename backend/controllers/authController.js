const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const signToken = (customer) => {
  return jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

const formatCustomer = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone || '',
  role: customer.role,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password is required and must be at least 6 characters.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Always force customer role, ignoring any client-supplied role
    const customer = await Customer.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'customer',
    });

    const token = signToken(customer);

    return res.status(201).json({
      success: true,
      token,
      customer: formatCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const customer = await Customer.findOne({
      email: String(email).toLowerCase().trim(),
    }).select('+password');

    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(customer);

    return res.status(200).json({
      success: true,
      token,
      customer: formatCustomer(customer),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { register, login };
