const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: errors.array()[0].msg
    });
  }
  next();
};

router.post('/register', [
  body('username').trim().isLength({ min: 3, max: 30 }).withMessage('用户名需3-30个字符'),
  body('email').isEmail().normalizeEmail().withMessage('请输入有效邮箱'),
  body('password').isLength({ min: 6 }).withMessage('密码至少6个字符')
], validateRequest, authController.register);

router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('请输入有效邮箱'),
  body('password').notEmpty().withMessage('密码不能为空')
], validateRequest, authController.login);

router.get('/profile', protect, authController.getProfile);

module.exports = router;
