const { User, Role } = require('../models');
const { verifyAccessToken } = require('../utils/jwt');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Bearer token is required');
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);

    const user = await User.findByPk(payload.sub, { include: [{ model: Role }] });
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid token user');
    }

    req.auth = {
      userId: user.id,
      role: user.Role.name,
      email: user.email
    };

    req.currentUser = user;
    next();
  } catch (error) {
    next(error instanceof UnauthorizedError ? error : new UnauthorizedError('Invalid or expired token'));
  }
}

function authorize(...roles) {
  const normalizedRoles = roles.map((r) => String(r).toLowerCase().trim());

  return (req, res, next) => {
    if (!req.auth) {
      return next(new UnauthorizedError('Not authenticated'));
    }

    if (!normalizedRoles.includes(req.auth.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }

    next();
  };
}

module.exports = {
  authenticate,
  authorize
};
