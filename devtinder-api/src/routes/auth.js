const express = require('express');
const bcrypt  = require('bcrypt');
const router  = express.Router();
const User    = require('../models/user');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/auth');
const { validateSignup, validateLogin, validatePassword } = require('../utils/validate');

// ── SIGN UP ───────────────────────────────────────────────────────
router.post('/signUp', async (req, res) => {
  try {
    validateSignup(req.body);

    const { firstName, lastName, email, password, age } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'This email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = new User({ firstName, lastName, email, password: passwordHash, age });
    await user.save();

    return res.status(201).json({ message: 'Account created successfully.' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// ── LOGIN ─────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    validateLogin(req.body);

    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isPasswordValid = await user.verifyPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = user.getJWT();

    // Set HttpOnly cookie for API requests
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: isProduction ? 'none' : 'lax',
      secure:   isProduction,
      maxAge:   7 * 24 * 60 * 60 * 1000,
    });

    // ALSO return token in response body so Angular can pass it to Socket.io
    // Socket.io cannot read HttpOnly cookies from JS — it needs the token directly
    return res.status(200).json({
      message: 'Login successful.',
      token,                          // ← this is what SocketService.connect() needs
      user: {
        id:        user._id,
        firstName: user.firstName,
        lastName:  user.lastName,
        email:     user.email,
        age:       user.age,
      },
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// ── LOGOUT ────────────────────────────────────────────────────────
router.post('/logout', (req, res) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.cookie('token', '', {
    httpOnly: true,
    sameSite: isProduction ? 'none' : 'lax',
    secure:   isProduction,
    expires:  new Date(0),
  });
  return res.status(200).json({ message: 'Logged out successfully.' });
});

// ── UPDATE PASSWORD ───────────────────────────────────────────────
router.patch('/updatePassword', verifyToken, async (req, res) => {
  try {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    const user = req.user;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ error: 'All password fields are required.' });
    }

    const isOldCorrect = await user.verifyPassword(oldPassword);
    if (!isOldCorrect) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    if (oldPassword === newPassword) {
      return res.status(400).json({ error: 'New password cannot be the same as the current one.' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New passwords do not match.' });
    }

    validatePassword(newPassword);

    const fullUser = await User.findById(user._id);
    fullUser.password = await bcrypt.hash(newPassword, 10);
    await fullUser.save();

    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.get('/auth/token', verifyToken, (req, res) => {
  const token = jwt.sign(
    { id: req.user._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '7d' }
  );
  return res.json({ token });
});

module.exports = router;
