const Todo = require('../models/Todo');
const MAX_TODOS = 20;

exports.getTodos = async (req, res, next) => {
  try {
    const { completed, priority, page = 1, limit = 10 } = req.query;

    const query = { userId: req.user._id };

    if (completed !== undefined) {
      query.completed = completed === 'true';
    }

    if (priority) {
      query.priority = priority;
    }

    const skip = (page - 1) * limit;

    const todos = await Todo.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Todo.countDocuments(query);

    res.json({
      success: true,
      data: todos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.createTodo = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    const todoCount = await Todo.countDocuments({ userId: req.user._id });

    if (todoCount >= MAX_TODOS) {
      return res.status(400).json({
        success: false,
        error: `每个用户最多只能创建 ${MAX_TODOS} 条待办事项`
      });
    }

    const todo = await Todo.create({
      userId: req.user._id,
      title,
      description,
      priority,
      dueDate
    });

    res.status(201).json({
      success: true,
      data: todo,
      message: '待办事项创建成功'
    });
  } catch (error) {
    next(error);
  }
};

exports.getTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        error: '待办事项不存在'
      });
    }

    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTodo = async (req, res, next) => {
  try {
    const { title, description, completed, priority, dueDate } = req.body;

    let todo = await Todo.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        error: '待办事项不存在'
      });
    }

    if (title !== undefined) todo.title = title;
    if (description !== undefined) todo.description = description;
    if (completed !== undefined) todo.completed = completed;
    if (priority !== undefined) todo.priority = priority;
    if (dueDate !== undefined) todo.dueDate = dueDate;

    todo = await todo.save();

    res.json({
      success: true,
      data: todo,
      message: '待办事项更新成功'
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        error: '待办事项不存在'
      });
    }

    res.json({
      success: true,
      message: '待办事项删除成功'
    });
  } catch (error) {
    next(error);
  }
};

exports.toggleTodo = async (req, res, next) => {
  try {
    const todo = await Todo.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        error: '待办事项不存在'
      });
    }

    todo.completed = !todo.completed;
    await todo.save();

    res.json({
      success: true,
      data: todo,
      message: todo.completed ? '标记为已完成' : '标记为未完成'
    });
  } catch (error) {
    next(error);
  }
};
