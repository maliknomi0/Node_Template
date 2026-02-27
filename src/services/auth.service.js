const bcrypt = require('bcryptjs');
const { User, Role } = require('../models');
const { signAccessToken } = require('../utils/jwt');
const { BadRequestError, ConflictError, UnauthorizedError } = require('../utils/errors');

const ALLOWED_ROLES = ['user', 'pharmacy', 'superadmin', 'admin', 'manger'];

async function register({ fullName, email, password, roleName = 'user' }) {
  if (!fullName || !email || !password) {
    throw new BadRequestError('fullName, email and password are required');
  }

  if (password.length < 8) {
    throw new BadRequestError('Password must be at least 8 characters long');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedRole = String(roleName).toLowerCase().trim();

  if (!ALLOWED_ROLES.includes(normalizedRole)) {
    throw new BadRequestError(`roleName must be one of: ${ALLOWED_ROLES.join(', ')}`);
  }

  const existingUser = await User.findOne({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new ConflictError('Email already exists');
  }

  const role = await Role.findOne({ where: { name: normalizedRole } });
  if (!role) {
    throw new BadRequestError('Role not found. Run seeders first.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    roleId: role.id
  });

  const payload = {
    sub: user.id,
    email: user.email,
    role: role.name
  };

  const accessToken = signAccessToken(payload);
  const created = await User.findByPk(user.id, { include: [{ model: Role }] });

  return {
    accessToken,
    user: created.toSafeJSON()
  };
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new BadRequestError('email and password are required');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({
    where: { email: normalizedEmail },
    include: [{ model: Role }]
  });

  if (!user) {
    throw new UnauthorizedError('Invalid credentials');
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);
  if (!isValidPassword) {
    throw new UnauthorizedError('Invalid credentials');
  }

  if (!user.isActive) {
    throw new UnauthorizedError('User account is inactive');
  }

  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    role: user.Role.name
  });

  return {
    accessToken,
    user: user.toSafeJSON()
  };
}

module.exports = {
  register,
  login,
  ALLOWED_ROLES
};
