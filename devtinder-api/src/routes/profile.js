const express         = require('express');
const router          = express.Router();
const User            = require('../models/user');
const Request         = require('../models/request');
const verifyToken     = require('../middleware/auth');
const { validateEditUser } = require('../utils/validate');

// ── GET MY PROFILE ────────────────────────────────────────────────
router.get('/profile', verifyToken, (req, res) => {
  // req.user is already populated by verifyToken middleware
  return res.status(200).json(req.user);
});

// ── EDIT PROFILE (firstName, lastName, age only) ──────────────────
router.patch('/profile/edit', verifyToken, async (req, res) => {
  try {
    if (!validateEditUser(req.body)) {
      return res.status(400).json({ error: 'Only firstName, lastName, and age can be updated.' });
    }

    const user = await User.findById(req.user._id);
    Object.keys(req.body).forEach((key) => {
      user[key] = req.body[key];
    });
    await user.save();

    return res.status(200).json({ message: 'Profile updated successfully.', user });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// ── SEND REQUEST (interested / ignored) ───────────────────────────
router.post('/sendRequest/:status/:toUserId', verifyToken, async (req, res) => {
  try {
    const { status, toUserId } = req.params;
    const fromUserId = req.user._id.toString();

    const allowedStatus = ['interested', 'ignored'];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: `"${status}" is not a valid request status. Use: interested, ignored.` });
    }

    if (toUserId === fromUserId) {
      return res.status(400).json({ error: 'You cannot send a request to yourself.' });
    }

    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const existing = await Request.findOne({
      $or: [
        { fromUser: fromUserId, toUser: toUserId },
        { fromUser: toUserId, toUser: fromUserId },
      ],
    });
    if (existing) {
      return res.status(400).json({ error: 'A request already exists between these users.' });
    }

    const request = new Request({ fromUser: fromUserId, toUser: toUserId, status });
    await request.save();

    return res.status(201).json({ message: `Request sent as "${status}".`, request });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ── REVIEW REQUEST (accepted / rejected) ──────────────────────────
router.patch('/request/review/:status/:requestId', verifyToken, async (req, res) => {
  try {
    const { status, requestId } = req.params;
    const userId = req.user._id;

    const allowedStatus = ['accepted', 'rejected'];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ error: `"${status}" is not a valid review status. Use: accepted, rejected.` });
    }

    const request = await Request.findOne({
      _id: requestId,
      toUser: userId,
      status: 'interested',
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found or not eligible for review.' });
    }

    request.status = status;
    await request.save();

    return res.status(200).json({ message: `Request ${status}.`, request });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
