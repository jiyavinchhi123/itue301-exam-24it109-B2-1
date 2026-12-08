const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function sanitizeCustomer(customerDoc) {
  return {
    id: customerDoc._id,
    name: customerDoc.name,
    email: customerDoc.email,
    phone: customerDoc.phone,
    role: customerDoc.role,
  };
}

/**
 * POST /api/v1/auth/register
 * Registers a new customer account (always forces role = 'customer').
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password || !phone) {
    throw new AppError('name, email, password, and phone are required.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingCustomer = await Customer.findOne({ email: normalizedEmail });
  if (existingCustomer) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const hashedPassword = await bcrypt.hash(String(password), 12);

  // Ignore any role sent in req.body; always assign 'customer'
  const customer = await Customer.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: hashedPassword,
    phone: String(phone).trim(),
    role: 'customer',
  });

  return res.status(201).json({
    success: true,
    message: 'Customer registered successfully',
    data: {
      customer: sanitizeCustomer(customer),
    },
  });
});

/**
 * POST /api/v1/auth/login
 * Authenticates a user and returns a 1-hour JWT with { id, role }.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const customer = await Customer.findOne({ email: normalizedEmail }).select('+password');

  if (!customer) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(String(password), customer.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = jwt.sign(
    { id: customer._id, role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      role: customer.role,
      customer: sanitizeCustomer(customer),
    },
  });
});

module.exports = { register, login };
