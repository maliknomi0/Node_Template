const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.me);

router.get('/admin-only', authenticate, authorize('admin', 'superadmin'), (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Admin area access granted',
    data: req.auth
  });
});

router.get('/pharmacy-only', authenticate, authorize('pharmacy'), (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Pharmacy area access granted',
    data: req.auth
  });
});

module.exports = router;
