require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const logger = require('./middlewares/logger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const categoriesRoutes = require('./routes/categoriesRoutes'); 
const articlesRoutes = require('./routes/articlesRoutes');
const authRoutes = require('./routes/authRoutes');   // bersama require lainnya
const userRoutes = require('./routes/userRoutes');   // bersama require lainnya

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET belum diisi di .env');
  process.exit(1);
}

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI belum diisi di .env');
  process.exit(1);
}

if (!process.env.CORS_ORIGIN) {
  console.error('CORS_ORIGIN belum diisi di .env');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware global ---------- 
app.use(logger);
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
}));

app.use(express.json());
// Express 5: req.body bernilai undefined bila request tidak membawa body JSON
app.use((req, res, next) => {
  req.body ??= {};
  next();
});

// ---------- Route dasar ----------
app.get('/', (req, res) => {
  res.send('Server Express.js berjalan!');
});

// ---------- Route per modul ----------
app.use('/articles', articlesRoutes);
app.use('/categories', categoriesRoutes); 
app.use('/auth', authRoutes);
app.use('/users', userRoutes);

// ---------- Handler 404 dan error handler (paling bawah) ----------
app.use(notFoundHandler);
app.use(errorHandler);

// app.listen(PORT, () => {
//   console.log(`Server berjalan di http://localhost:${PORT}`);
// });

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Terhubung ke MongoDB');
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung:', err.message);
    process.exit(1);
  });