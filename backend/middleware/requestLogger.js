/**
 * Logs every HTTP request upon completion in the format:
 * [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
 */
function requestLogger(req, res, next) {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration} ms]`);
  });

  next();
}

module.exports = requestLogger;
