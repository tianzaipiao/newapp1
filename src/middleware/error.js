const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  console.error('Error:', err);

  if (err.name === 'CastError') {
    error = {
      statusCode: 400,
      error: 'ID格式无效'
    };
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = {
      statusCode: 400,
      error: `${field}已存在`
    };
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    error = {
      statusCode: 400,
      error: messages.join('; ')
    };
  }

  if (err.name === 'JsonWebTokenError') {
    error = {
      statusCode: 401,
      error: '令牌无效'
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      statusCode: 401,
      error: '令牌已过期'
    };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.error || '服务器错误'
  });
};

module.exports = errorHandler;
