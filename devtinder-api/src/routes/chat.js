const express     = require('express');
const router      = express.Router();
const Message     = require('../models/message');
const Request     = require('../models/request');
const verifyToken = require('../middleware/auth');

// GET /chat/:userId — fetch message history with a connection
// Only allowed if both users are connected (accepted request exists)
router.get('/chat/:userId', verifyToken, async (req, res) => {
  try {
    const myId     = req.user._id;
    const otherId  = req.params.userId;
    const page     = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit    = Math.min(parseInt(req.query.limit) || 30, 100);
    const skip     = (page - 1) * limit;

    // Verify these two users are actually connected
    const connection = await Request.findOne({
      $or: [
        { fromUser: myId,    toUser: otherId, status: 'accepted' },
        { fromUser: otherId, toUser: myId,    status: 'accepted' },
      ],
    });

    if (!connection) {
      return res.status(403).json({ error: 'You can only chat with your connections.' });
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId,    receiverId: otherId },
        { senderId: otherId, receiverId: myId    },
      ],
    })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .select('senderId receiverId text createdAt');

    return res.status(200).json({ messages, page, limit });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
