require('dotenv').config();

const express      = require('express');
const http         = require('http');
const { Server }   = require('socket.io');
const cookieParser = require('cookie-parser');
const cors         = require('cors');
const path         = require('path');
const jwt          = require('jsonwebtoken');
const User         = require('./src/models/user');
const Message      = require('./src/models/message');   // NEW
const Request      = require('./src/models/request');
const connectDB    = require('./src/config/db');

const authRouter    = require('./src/routes/auth');
const profileRouter = require('./src/routes/profile');
const userRouter    = require('./src/routes/user');
const chatRouter    = require('./src/routes/chat');     // NEW
const uploadRouter  = require('./src/routes/upload');   // NEW

const app    = express();
const server = http.createServer(app);                 // Wrap for Socket.io
const PORT   = process.env.PORT || 3000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:4200')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    // Allow tools like curl/Postman without origin header
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

// ── Socket.io setup ──────────────────────────────────────────────
const io = new Server(server, {
  cors: corsOptions,
});

// Socket.io JWT auth middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required.'));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = await User.findById(decoded.id).select('-password');
    if (!user) return next(new Error('User not found.'));

    socket.user = user;  // Attach user to socket
    next();
  } catch {
    next(new Error('Invalid or expired token.'));
  }
});

io.on('connection', (socket) => {
  console.log(`🟢 Socket connected: ${socket.user.firstName} (${socket.user._id})`);

  // Each user joins their own private room (their userId)
  socket.join(socket.user._id.toString());

  // ── Send message event ───────────────────────────────────────
  socket.on('sendMessage', async ({ receiverId, text }) => {
    try {
      if (!text?.trim()) return;
      if (text.length > 2000) return;

      const senderId = socket.user._id;

      // Verify connection exists before allowing message
      const connection = await Request.findOne({
        $or: [
          { fromUser: senderId, toUser: receiverId, status: 'accepted' },
          { fromUser: receiverId, toUser: senderId, status: 'accepted' },
        ],
      });

      if (!connection) {
        socket.emit('error', { message: 'You can only message your connections.' });
        return;
      }

      // Save to DB
      const message = await Message.create({
        senderId,
        receiverId,
        text: text.trim(),
      });

      const payload = {
        _id:        message._id,
        senderId,
        receiverId,
        text:       message.text,
        createdAt:  message.createdAt,
      };

      // Emit to receiver's room (if online)
      io.to(receiverId.toString()).emit('receiveMessage', payload);

      // Emit back to sender (confirmation)
      socket.emit('receiveMessage', payload);

    } catch (err) {
      socket.emit('error', { message: 'Message failed to send.' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`🔴 Socket disconnected: ${socket.user.firstName}`);
  });
});

// ── Express Middleware ───────────────────────────────────────────
app.use(cors({
  ...corsOptions,
}));
app.use(express.json());
app.use(cookieParser());
app.set('trust proxy', 1);

// Serve uploaded photos as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ──────────────────────────────────────────────────────
app.use('/', authRouter);
app.use('/', profileRouter);
app.use('/', userRouter);
app.use('/', chatRouter);    // NEW
app.use('/', uploadRouter);  // NEW

// ── Global error handler ─────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// ── Boot ─────────────────────────────────────────────────────────
connectDB()
  .then(() => {
    console.log('✅ Database connected');
    server.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });
