const express     = require('express');
const router      = express.Router();
const Request     = require('../models/request');
const User        = require('../models/user');
const verifyToken = require('../middleware/auth');

// ── PENDING REQUESTS (received) ───────────────────────────────────
router.get('/user/requests', verifyToken, async (req, res) => {
  try {
    const userId = req.user._id;

    const requests = await Request.find({ toUser: userId, status: 'interested' })
      .populate('fromUser', ['firstName', 'lastName', 'email', 'age']);

    return res.status(200).json({ requests });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ── CONNECTIONS (accepted both ways) ──────────────────────────────
router.get('/user/connections', verifyToken, async (req, res) => {
  try {
    const userId = req.user._id;

    const accepted = await Request.find({
      $or: [
        { toUser: userId, status: 'accepted' },
        { fromUser: userId, status: 'accepted' },
      ],
    })
      .populate('fromUser', ['firstName', 'lastName', 'email', 'age'])
      .populate('toUser',   ['firstName', 'lastName', 'email', 'age']);

    // Return the "other" user in each pair
    const connections = accepted.map((r) =>
      r.fromUser._id.toString() === userId.toString() ? r.toUser : r.fromUser
    );

    return res.status(200).json({ connections });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ── FEED (users not yet interacted with) ──────────────────────────
router.get('/user/feed', verifyToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const page   = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit  = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip   = (page - 1) * limit;

    // Gather all user IDs that have been interacted with
    const interacted = await Request.find({
      $or: [{ fromUser: userId }, { toUser: userId }],
    }).select('fromUser toUser');

    const excludeIds = new Set([userId.toString()]);
    interacted.forEach((r) => {
      excludeIds.add(r.fromUser.toString());
      excludeIds.add(r.toUser.toString());
    });

    const feed = await User.find({ _id: { $nin: Array.from(excludeIds) } })
      .select('-password')
      .skip(skip)
      .limit(limit);

    return res.status(200).json({ feed, page, limit });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
