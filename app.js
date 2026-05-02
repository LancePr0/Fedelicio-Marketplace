const express = require('express');
const morgan = require('morgan');
const path = require('path');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cookieParser = require('cookie-parser');

const AppError = require('./utils/appError');
const globalErrorHandler = require('./controllers/errorControllers');
const productRouter = require('./routes/productRoutes');
const authRouter = require('./routes/authRoutes');

const app = express();

// 1) SECURITY HTTP HEADERS
app.use(helmet());

// 2) DEVELOPMENT LOGGING
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// 3) RATE LIMITING - 100 requests per hour per IP
const limiter = rateLimit({
  max: 100,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in an hour!'
});
app.use('/api', limiter);

// 4) BODY PARSER & COOKIE PARSER
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 5) DATA SANITIZATION against NoSQL query injection
app.use(mongoSanitize());

// 6) DATA SANITIZATION against XSS attacks
app.use(xss());

// 7) PREVENT HTTP PARAMETER POLLUTION
app.use(
  hpp({
    whitelist: ['price', 'category', 'seller']
  })
);

// Routes
app.use('/api/v1/users', authRouter);
app.use('/api/v1/products', productRouter);

// Handle undefined routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handler
app.use(globalErrorHandler);

module.exports = app;