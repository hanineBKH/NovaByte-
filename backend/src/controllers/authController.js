const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../middleware/auth');

const publicUser = (u) => ({ _id: String(u._id), name: u.name, email: u.email, role: u.role });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Un compte existe déjà avec cette adresse e-mail');

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  // Même message dans les deux cas pour ne pas révéler quels e-mails existent
  if (!user || !(await bcrypt.compare(password, user.password))) throw new ApiError(401, 'E-mail ou mot de passe incorrect');
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

exports.me = (req, res) => res.json({ user: publicUser(req.user) });
