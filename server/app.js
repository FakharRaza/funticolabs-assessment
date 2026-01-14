/* ===== Dependencies ===== */
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

/* ===== App Setup ===== */
const app = express();
const server = http.createServer(app);

/* ===== Middleware ===== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve uploads folder with /uploads prefix
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// CORS setup
const allowedOrigins = [process.env.CLIENT_URL || 'http://localhost:3000'];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  })
);

/* ===== MongoDB Connection ===== */
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1); // Exit if DB connection fails
  });

/* ===== Routes ===== */
app.get('/', (req, res) => {
  res.status(200).json({ success: true });
});

app.use('/api/user', require('./routes/users'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/common', require('./routes/common'));
app.use('/api/property', require('./routes/property'));
app.use('/api/email', require('./routes/email'));

/* ===== 404 Handler ===== */
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

/* ===== Error Handler ===== */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

/* ===== Global Unhandled Rejection Handler ===== */
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  server.close(() => process.exit(1));
});

/* ===== Server Start ===== */
const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

/* ===== Export App for Testing ===== */
module.exports = app;
