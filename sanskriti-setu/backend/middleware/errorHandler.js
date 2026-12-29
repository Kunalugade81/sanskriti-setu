// Central error handler - keeps every route's try/catch short by just
// calling next(err) and letting this format the response.
function errorHandler(err, req, res, next) {
  console.error(err.stack || err);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Something went wrong on the server',
  });
}

function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

module.exports = { errorHandler, notFound };
