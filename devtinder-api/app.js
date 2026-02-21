require('dotenv').config();

const express    = require('express');
const cookieParser = require('cookie-parser');
const cors       = require('cors');
const connectDB  = require('./src/config/db');

const authRouter    = require('./src/routes/auth');
const profileRouter = require('./src/routes/profile');
const userRouter    = require('./src/routes/user');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:4200',
  credentials: true,   // allow cookies
}));
app.use(express.json());
app.use(cookieParser());

// ── Routes ──────────────────────────────────────────────────────
app.use('/', authRouter);
app.use('/', profileRouter);
app.use('/', userRouter);

// ── Global error handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// ── Boot ─────────────────────────────────────────────────────────
connectDB()
  .then(() => {
    console.log('✅ Database connected');
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });
