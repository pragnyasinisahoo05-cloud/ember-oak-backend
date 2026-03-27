const express = require('express');
const User = require('../models/User');
const Reservation = require('../models/Reservation');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// ── GET /api/admin/stats ───────────────────────────────
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const [userCount, reservationCount, orderCount, orders] = await Promise.all([
      User.countDocuments(),
      Reservation.countDocuments(),
      Order.countDocuments(),
      Order.find({}, 'total'),
    ]);

    const revenue = orders.reduce((sum, o) => sum + o.total, 0);

    res.json({ userCount, reservationCount, orderCount, revenue });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

// ── GET /api/admin/users ───────────────────────────────
router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message });
  }
});

module.exports = router;
