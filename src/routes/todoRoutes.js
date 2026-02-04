const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const todoController = require('../controllers/todoController');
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

router.use(protect);

router.get('/', [
  query('completed').optional().isBoolean().withMessage('completed参数无效'),
  query('priority').optional().isIn(['low', 'medium', 'high']).withMessage('priority参数无效'),
  query('page').optional().isInt({ min: 1 }).withMessage('page参数无效'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit参数无效')
], validateRequest, todoController.getTodos);

router.post('/', [
  body('title').trim().notEmpty().withMessage('标题不能为空').isLength({ max: 200 }).withMessage('标题最多200个字符'),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('描述最多2000个字符'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('priority参数无效'),
  body('dueDate').optional().isISO8601().withMessage('dueDate格式无效')
], validateRequest, todoController.createTodo);

router.get('/:id', todoController.getTodo);

router.put('/:id', [
  body('title').optional().trim().notEmpty().withMessage('标题不能为空').isLength({ max: 200 }).withMessage('标题最多200个字符'),
  body('description').optional().trim().isLength({ max: 2000 }).withMessage('描述最多2000个字符'),
  body('completed').optional().isBoolean().withMessage('completed参数无效'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('priority参数无效'),
  body('dueDate').optional().isISO8601().withMessage('dueDate格式无效')
], validateRequest, todoController.updateTodo);

router.delete('/:id', todoController.deleteTodo);

router.patch('/:id/toggle', todoController.toggleTodo);

module.exports = router;
