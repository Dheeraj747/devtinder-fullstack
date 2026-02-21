const express     = require('express');
const router      = express.Router();
const multer      = require('multer');
const path        = require('path');
const fs          = require('fs');
const User        = require('../models/user');
const verifyToken = require('../middleware/auth');

// ── Storage config ────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads/avatars');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext      = path.extname(file.originalname).toLowerCase();
    const filename = `${req.user._id}_${Date.now()}${ext}`;
    cb(null, filename);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, and WebP images are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB max
});

// POST /profile/photo — upload or replace profile photo
router.post('/profile/photo', verifyToken, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    const user = await User.findById(req.user._id);

    // Delete old photo file if it exists
    if (user.photoUrl) {
      const oldPath = path.join(__dirname, '../../', user.photoUrl);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    // Store relative URL — served as static from /uploads
    user.photoUrl = `uploads/avatars/${req.file.filename}`;
    await user.save();

    return res.status(200).json({
      message:  'Profile photo updated.',
      photoUrl: `/${user.photoUrl}`,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// DELETE /profile/photo — remove profile photo
router.delete('/profile/photo', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.photoUrl) {
      return res.status(400).json({ error: 'No profile photo to remove.' });
    }

    const filePath = path.join(__dirname, '../../', user.photoUrl);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    user.photoUrl = undefined;
    await user.save();

    return res.status(200).json({ message: 'Profile photo removed.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
